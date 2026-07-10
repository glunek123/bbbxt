import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SERVER_DIR = join(__dirname, '..', '..'); // server/tests/e2e -> server
const PORT = 3100;
const HTTP_URL = `http://localhost:${PORT}`;
const WS_URL = `ws://localhost:${PORT}/ws`;

let server;

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['index.js'], {
      cwd: SERVER_DIR,
      env: { ...process.env, PORT: String(PORT) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let resolved = false;
    const onData = (d) => {
      if (!resolved && d.toString().includes('后端服务已启动')) {
        resolved = true;
        resolve(child);
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('error', reject);
    setTimeout(() => {
      if (!resolved) reject(new Error('server start timeout'));
    }, 15000);
  });
}

before(async () => {
  server = await startServer();
  process.on('exit', () => server && server.kill('SIGKILL'));
});

after(() => {
  if (server) server.kill('SIGKILL');
});

function connect() {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WS_URL);
    ws._events = [];
    ws.on('message', (raw) => {
      try {
        ws._events.push(JSON.parse(raw.toString()));
      } catch {
        /* ignore */
      }
    });
    ws.on('open', () => resolve(ws));
    ws.on('error', reject);
  });
}

function send(ws, obj) {
  ws.send(JSON.stringify(obj));
}

function waitFor(ws, type, predicate = () => true, timeout = 4000) {
  const existing = ws._events.find((e) => e.type === type && predicate(e));
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve, reject) => {
    const onMsg = (raw) => {
      try {
        const e = JSON.parse(raw.toString());
        if (e.type === type && predicate(e)) {
          ws.off('message', onMsg);
          clearTimeout(timer);
          resolve(e);
        }
      } catch {
        /* ignore */
      }
    };
    ws.on('message', onMsg);
    const timer = setTimeout(() => {
      ws.off('message', onMsg);
      reject(new Error(`timeout waiting for ${type}`));
    }, timeout);
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test('POST /api/notify 创建房间并返回 roomId/notifiedCount，响应不含律师敏感字段', async () => {
  const res = await fetch(`${HTTP_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: '北京' }),
  });
  const data = await res.json();
  assert.equal(data.code, 0);
  assert.ok(data.data.roomId);
  assert.equal(data.data.region, '北京');
  assert.equal(data.data.notifiedCount, 2);
  assert.equal(data.data.platformNotifiedCount, 1);
  const dump = JSON.stringify(data);
  assert.ok(!dump.includes('13800000001'), '响应不应泄露律师 phone');
  assert.ok(!dump.includes('张律师'), '响应不应泄露律师 name');
});

test('注册律师会收到站内聊天室邀请通知，未注册律师仅短信通知', async () => {
  const loginRes = await fetch(`${HTTP_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'lawyer_zhang', password: '123456' }),
  });
  const loginData = await loginRes.json();
  assert.equal(loginData.code, 0);
  assert.ok(loginData.data.token);

  const notifyRes = await fetch(`${HTTP_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: '北京' }),
  });
  const notifyData = await notifyRes.json();
  assert.equal(notifyData.code, 0);
  assert.equal(notifyData.data.notifiedCount, 2);
  assert.equal(notifyData.data.platformNotifiedCount, 1);

  const listRes = await fetch(`${HTTP_URL}/api/system-notifications`, {
    headers: { Authorization: `Bearer ${loginData.data.token}` },
  });
  const listData = await listRes.json();
  assert.equal(listData.code, 0);
  const invite = listData.data.notifications.find(
    (item) => item.roomId === notifyData.data.roomId
  );
  assert.ok(invite);
  assert.equal(invite.role, 'lawyer');
  assert.equal(invite.read, false);

  const readRes = await fetch(
    `${HTTP_URL}/api/system-notifications/${invite.id}/read`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginData.data.token}` },
    }
  );
  const readData = await readRes.json();
  assert.equal(readData.code, 0);
  assert.equal(readData.data.notification.read, true);
});

test('GET /api/health 健康检查返回 ok', async () => {
  const res = await fetch(`${HTTP_URL}/api/health`);
  const data = await res.json();
  assert.equal(data.code, 0);
  assert.equal(data.data.status, 'ok');
});

test('GET /api/rooms/:roomId/status 返回当前在线律师人数', async () => {
  const roomId = 'status-room';

  const emptyRes = await fetch(`${HTTP_URL}/api/rooms/${roomId}/status`);
  const emptyData = await emptyRes.json();
  assert.equal(emptyData.code, 0);
  assert.equal(emptyData.data.roomCount, 0);
  assert.equal(emptyData.data.lawyerCount, 0);

  const lawyer = await connect();
  send(lawyer, { type: 'join', roomId, role: 'lawyer' });
  await waitFor(lawyer, 'joined');

  const activeRes = await fetch(`${HTTP_URL}/api/rooms/${roomId}/status`);
  const activeData = await activeRes.json();
  assert.equal(activeData.code, 0);
  assert.equal(activeData.data.roomCount, 1);
  assert.equal(activeData.data.lawyerCount, 1);
  assert.equal(activeData.data.participants[0].role, 'lawyer');

  lawyer.close();
  await sleep(80);

  const closedRes = await fetch(`${HTTP_URL}/api/rooms/${roomId}/status`);
  const closedData = await closedRes.json();
  assert.equal(closedData.data.roomCount, 0);
  assert.equal(closedData.data.lawyerCount, 0);
});

test('注册律师加入聊天室时广播 AI 助手姓名地区入场消息', async () => {
  const loginRes = await fetch(`${HTTP_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'lawyer_zhang', password: '123456' }),
  });
  const loginData = await loginRes.json();
  assert.equal(loginData.code, 0);
  assert.ok(loginData.data.token);

  const notifyRes = await fetch(`${HTTP_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: '北京' }),
  });
  const { roomId } = (await notifyRes.json()).data;

  const user = await connect();
  send(user, { type: 'join', roomId, role: 'user' });
  await waitFor(user, 'joined');

  const lawyer = await connect();
  send(lawyer, {
    type: 'join',
    roomId,
    role: 'lawyer',
    token: loginData.data.token,
  });
  await waitFor(lawyer, 'joined');

  const system = await waitFor(
    user,
    'system',
    (event) => event.reason === 'lawyer_joined'
  );
  assert.equal(system.from, 'assistant');
  assert.equal(system.fromId, 'ai-assistant');
  assert.equal(system.assistant, true);
  assert.equal(system.level, 'info');
  assert.match(system.content, /张律师（北京）已加入交流室/);
  assert.match(system.content, /当前已有 1 位律师在线/);

  lawyer.close();
  user.close();
});

test('无有效 token 的律师加入时 AI 助手使用匿名地区兜底', async () => {
  const notifyRes = await fetch(`${HTTP_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: '北京' }),
  });
  const { roomId } = (await notifyRes.json()).data;

  const user = await connect();
  send(user, { type: 'join', roomId, role: 'user' });
  await waitFor(user, 'joined');

  const lawyer = await connect();
  send(lawyer, { type: 'join', roomId, role: 'lawyer', token: 'bad-token' });
  await waitFor(lawyer, 'joined');

  const system = await waitFor(
    user,
    'system',
    (event) => event.reason === 'lawyer_joined'
  );
  assert.equal(system.content, 'AI助手：一位北京律师已加入交流室。');

  lawyer.close();
  user.close();
});

test('消息命中敏感词后原消息照常发送并公开广播 AI 助手提醒', async () => {
  const roomId = 'sensitive-room';
  const user = await connect();
  const lawyer = await connect();

  send(user, { type: 'join', roomId, role: 'user' });
  await waitFor(user, 'joined');

  send(lawyer, { type: 'join', roomId, role: 'lawyer' });
  await waitFor(lawyer, 'joined');

  send(user, { type: 'msg', content: '我们加微信私下转账吧' });

  const lawyerMsg = await waitFor(lawyer, 'msg', (event) =>
    event.content.includes('加微信')
  );
  assert.equal(lawyerMsg.from, 'user');

  const userReminder = await waitFor(
    user,
    'system',
    (event) => event.reason === 'contact'
  );
  const lawyerReminder = await waitFor(
    lawyer,
    'system',
    (event) => event.reason === 'contact'
  );
  assert.equal(userReminder.level, 'warning');
  assert.equal(lawyerReminder.level, 'warning');
  assert.match(userReminder.content, /平台内继续沟通/);
  assert.match(lawyerReminder.content, /平台内继续沟通/);

  lawyer.close();
  user.close();
});

test('双角色 WS 实时互发闭环（user <-> lawyer）', async () => {
  // 1. 创建房间
  const notifyRes = await fetch(`${HTTP_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: '上海' }),
  });
  const { roomId } = (await notifyRes.json()).data;
  assert.ok(roomId);

  // 2. user 加入
  const user = await connect();
  send(user, { type: 'join', roomId, role: 'user' });
  const userJoined = await waitFor(user, 'joined');
  assert.equal(userJoined.role, 'user');
  assert.equal(userJoined.roomId, roomId);
  assert.deepEqual(userJoined.peers, ['user']);
  assert.equal(userJoined.roomCount, 1);
  assert.equal(typeof userJoined.clientId, 'string');

  // 3. lawyer 加入
  const lawyer = await connect();
  send(lawyer, { type: 'join', roomId, role: 'lawyer' });
  const lawyerJoined = await waitFor(lawyer, 'joined');
  assert.equal(lawyerJoined.role, 'lawyer');
  assert.ok(lawyerJoined.peers.includes('user'));
  assert.ok(lawyerJoined.peers.includes('lawyer'));
  assert.equal(lawyerJoined.roomCount, 2);
  assert.equal(typeof lawyerJoined.clientId, 'string');

  // user 应收到 lawyer 的 peerJoined
  const peerJoined = await waitFor(user, 'peerJoined', (e) => e.role === 'lawyer');
  assert.equal(peerJoined.role, 'lawyer');

  // 4. user 发消息 -> lawyer 收到 from:'user'
  send(user, { type: 'msg', content: '你好，我要咨询合同纠纷' });
  const lawyerMsg = await waitFor(lawyer, 'msg', (e) => e.from === 'user');
  assert.equal(lawyerMsg.from, 'user');
  assert.equal(lawyerMsg.content, '你好，我要咨询合同纠纷');
  assert.equal(typeof lawyerMsg.id, 'string');
  assert.equal(typeof lawyerMsg.timestamp, 'number');

  // 5. lawyer 回消息 -> user 收到 from:'lawyer'
  send(lawyer, { type: 'msg', content: '您好，请详细描述情况' });
  const userMsg = await waitFor(user, 'msg', (e) => e.from === 'lawyer');
  assert.equal(userMsg.from, 'lawyer');
  assert.equal(userMsg.content, '您好，请详细描述情况');

  // 6. user 主动离开 -> lawyer 收到 peerLeft role:'user'
  send(user, { type: 'leave' });
  const peerLeft = await waitFor(lawyer, 'peerLeft', (e) => e.role === 'user');
  assert.equal(peerLeft.role, 'user');

  lawyer.close();
  user.close();
});

test('WS 房间支持多名律师同时接入并互相收发消息', async () => {
  const notifyRes = await fetch(`${HTTP_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: '北京' }),
  });
  const { roomId } = (await notifyRes.json()).data;
  assert.ok(roomId);

  const user = await connect();
  send(user, { type: 'join', roomId, role: 'user' });
  await waitFor(user, 'joined');

  const lawyerA = await connect();
  send(lawyerA, { type: 'join', roomId, role: 'lawyer' });
  const lawyerAJoined = await waitFor(lawyerA, 'joined');
  assert.equal(lawyerAJoined.roomCount, 2);

  const lawyerB = await connect();
  send(lawyerB, { type: 'join', roomId, role: 'lawyer' });
  const lawyerBJoined = await waitFor(lawyerB, 'joined');
  assert.equal(lawyerBJoined.roomCount, 3);
  assert.equal(
    lawyerBJoined.peers.filter((peer) => peer === 'lawyer').length,
    2
  );

  const userSeesSecondLawyer = await waitFor(
    user,
    'peerJoined',
    (e) => e.clientId === lawyerBJoined.clientId
  );
  assert.equal(userSeesSecondLawyer.roomCount, 3);

  send(lawyerA, { type: 'msg', content: '律师 A 的意见' });
  const userMsgFromA = await waitFor(
    user,
    'msg',
    (e) => e.fromId === lawyerAJoined.clientId
  );
  assert.equal(userMsgFromA.from, 'lawyer');
  assert.equal(userMsgFromA.content, '律师 A 的意见');

  const lawyerBMsgFromA = await waitFor(
    lawyerB,
    'msg',
    (e) => e.fromId === lawyerAJoined.clientId
  );
  assert.notEqual(lawyerBMsgFromA.fromId, lawyerBJoined.clientId);

  send(lawyerB, { type: 'msg', content: '律师 B 的补充' });
  const lawyerAMsgFromB = await waitFor(
    lawyerA,
    'msg',
    (e) => e.fromId === lawyerBJoined.clientId
  );
  assert.equal(lawyerAMsgFromB.content, '律师 B 的补充');
  assert.notEqual(lawyerAMsgFromB.fromId, lawyerAJoined.clientId);

  lawyerB.close();
  lawyerA.close();
  user.close();
});

test('未 join 直接发 msg 应收到 error（请先发送 join）', async () => {
  const ws = await connect();
  send(ws, { type: 'msg', content: 'hi' });
  const err = await waitFor(ws, 'error');
  assert.ok(err.message);
  assert.match(err.message, /请先发送 join/);
  ws.close();
});
