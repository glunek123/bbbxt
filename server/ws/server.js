import { WebSocketServer, WebSocket } from 'ws';
import { nanoid } from 'nanoid';
import * as roomManager from './roomManager.js';
import { WS_EVENTS, validateIncoming } from './protocol.js';
import * as assistantService from '../services/assistantService.js';
import * as authService from '../services/authService.js';
import * as lawyerService from '../services/lawyerService.js';
import * as roomService from '../services/roomService.js';

/**
 * 初始化 WebSocket 服务，挂载在已有的 HTTP server 上，路径 /ws。
 * 连接建立后必须先发送 join 才能收发消息；否则返回 error。
 *
 * @param {import('http').Server} server
 * @returns {WebSocketServer}
 */
export function initWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    // 为每个连接分配唯一会话 ID，用于房间内反查与去重
    ws.sessionId = nanoid(8);
    ws.joined = false;
    ws.roomId = null;
    ws.role = null;

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return sendError(ws, 'JSON 解析失败');
      }
      const { ok, error } = validateIncoming(msg);
      if (!ok) return sendError(ws, error);
      // 未加入房间前，仅允许 join
      if (msg.type !== WS_EVENTS.CLIENT.JOIN && !ws.joined) {
        return sendError(ws, '请先发送 join');
      }
      handleMessage(ws, msg);
    });

    ws.on('close', () => {
      const result = roomManager.leave(ws);
      if (result) {
        roomManager.broadcast(
          result.roomId,
          WS_EVENTS.SERVER.PEER_LEFT,
          {
            role: result.role,
            clientId: result.clientId,
            peers: result.peers,
            participants: result.participants,
            roomCount: result.count,
          }
        );
        if (result.role) {
          roomManager.broadcast(
            result.roomId,
            WS_EVENTS.SERVER.STATUS,
            { from: result.role, fromId: result.clientId, online: false }
          );
        }
      }
    });

    ws.on('error', () => {
      /* 忽略连接级错误 */
    });
  });

  return wss;
}

/**
 * 按协议分发客户端消息。
 * @param {import('ws').WebSocket} ws
 * @param {object} msg
 */
function handleMessage(ws, msg) {
  const { JOIN, MSG, TYPING, LEAVE } = WS_EVENTS.CLIENT;
  const { JOINED, PEER_JOINED, PEER_LEFT, STATUS, SYSTEM } = WS_EVENTS.SERVER;

  switch (msg.type) {
    case JOIN: {
      const { roomId, role } = msg;
      const room = roomService.getRoom(roomId);
      const roomRegion = room?.region || '';
      const participantMeta = resolveParticipantMeta(msg.token, role, roomRegion);
      // 同一 ws 重复 join（如前端页面跳转复用连接）：只回执，不重复广播 peerJoined
      const alreadyJoined =
        ws.joined && ws.roomId === roomId && ws.role === role;
      const result = roomManager.join(
        ws,
        roomId,
        role,
        roomRegion,
        participantMeta
      );
      ws.joined = true;
      ws.roomId = roomId;
      ws.role = role;
      // 回执给加入者（含当前 peers 列表）
      ws.send(
        JSON.stringify({
          type: JOINED,
          roomId,
          role,
          clientId: ws.sessionId,
          peers: result.peers,
          participants: result.participants,
          roomCount: result.count,
          region: result.region,
        })
      );
      if (!alreadyJoined) {
        roomManager.broadcast(
          roomId,
          PEER_JOINED,
          {
            role,
            clientId: ws.sessionId,
            peers: result.peers,
            participants: result.participants,
            roomCount: result.count,
            displayName: participantMeta.displayName,
            region: participantMeta.region,
          },
          ws
        );
        roomManager.broadcast(
          roomId,
          STATUS,
          { from: role, fromId: ws.sessionId, online: true },
          ws
        );
        if (role === 'lawyer') {
          const lawyerCount = result.peers.filter((peer) => peer === 'lawyer')
            .length;
          roomManager.broadcast(
            roomId,
            SYSTEM,
            assistantService.createLawyerJoinedMessage({
              displayName: participantMeta.displayName,
              region: participantMeta.region || result.region,
              lawyerCount,
            })
          );
        }
      }
      break;
    }
    case MSG: {
      const payload = {
        id: nanoid(10),
        from: ws.role,
        fromId: ws.sessionId,
        content: msg.content,
        timestamp: Date.now(),
      };
      // 消息只广播给房内其他客户端，发送方依赖乐观渲染
      roomManager.broadcast(ws.roomId, MSG, payload, ws);
      const reminder = assistantService.createSensitiveReminderMessage(
        msg.content
      );
      if (reminder) {
        roomManager.broadcast(ws.roomId, SYSTEM, reminder);
      }
      break;
    }
    case TYPING: {
      roomManager.broadcast(
        ws.roomId,
        TYPING,
        { from: ws.role, fromId: ws.sessionId, isTyping: msg.isTyping },
        ws
      );
      break;
    }
    case LEAVE: {
      const result = roomManager.leave(ws);
      ws.joined = false;
      if (result) {
        roomManager.broadcast(
          result.roomId,
          PEER_LEFT,
          {
            role: result.role,
            clientId: result.clientId,
            peers: result.peers,
            participants: result.participants,
            roomCount: result.count,
          },
          ws
        );
        roomManager.broadcast(
          result.roomId,
          STATUS,
          { from: result.role, fromId: result.clientId, online: false },
          ws
        );
      }
      break;
    }
    default:
      break;
  }
}

/** 向单个客户端发送 error 信封 */
function sendError(ws, message) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: WS_EVENTS.SERVER.ERROR, message }));
  }
}

function resolveParticipantMeta(token, role, fallbackRegion) {
  const meta = {
    region: fallbackRegion || '',
  };

  const session = authService.getSession(token);
  const user = session?.user;
  if (!user || user.role !== role) return meta;

  meta.userId = user.id;
  meta.displayName = user.displayName;

  if (role === 'lawyer' && user.lawyerId) {
    const lawyer = lawyerService.findById(user.lawyerId);
    meta.lawyerId = user.lawyerId;
    meta.region = lawyer?.region || fallbackRegion || '';
  }

  return meta;
}
