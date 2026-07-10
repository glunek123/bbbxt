import { nanoid } from 'nanoid';
import { WebSocket } from 'ws';

/**
 * 房间管理器：维护所有聊天室的连接关系与在线状态。
 *
 * 数据结构：
 *   rooms: Map<roomId, { roomId, region, clients: Map<sessionId, {ws, role, online}> }>
 *   sessionIndex: Map<sessionId, roomId>   // sessionId -> roomId 反查，便于离开/断线清理
 */

const rooms = new Map();
const sessionIndex = new Map();

function ensureRoom(roomId, region) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, { roomId, region: region || '', clients: new Map() });
  }
  return rooms.get(roomId);
}

function getPeers(room) {
  return [...room.clients.values()].map((client) => client.role);
}

function getParticipants(room) {
  return [...room.clients.entries()].map(([clientId, client]) => {
    const participant = {
      clientId,
      role: client.role,
    };
    if (client.displayName) participant.displayName = client.displayName;
    if (client.region) participant.region = client.region;
    return participant;
  });
}

/**
 * 客户端加入房间。
 * @param {import('ws').WebSocket} ws
 * @param {string} roomId
 * @param {string} role
 * @param {string} [region]
 * @param {{displayName?:string,region?:string,userId?:string,lawyerId?:string}} [metadata]
 * @returns {{peers:string[], region:string, count:number}}
 */
export function join(ws, roomId, role, region, metadata = {}) {
  const room = ensureRoom(roomId, region);
  const sessionId = ws.sessionId;
  room.clients.set(sessionId, {
    ws,
    role,
    online: true,
    userId: metadata.userId,
    lawyerId: metadata.lawyerId,
    displayName: metadata.displayName,
    region: metadata.region,
  });
  sessionIndex.set(sessionId, roomId);
  return {
    peers: getPeers(room),
    participants: getParticipants(room),
    region: room.region,
    count: room.clients.size,
  };
}

/**
 * 客户端离开房间（主动 leave 或断线）。
 * @param {import('ws').WebSocket} ws
 * @returns {{role:string, peers:string[], roomId:string}|null}
 */
export function leave(ws) {
  const sessionId = ws.sessionId;
  const roomId = sessionIndex.get(sessionId);
  if (!roomId) return null;
  const room = rooms.get(roomId);
  const client = room?.clients.get(sessionId);
  const role = client?.role;
  room?.clients.delete(sessionId);
  sessionIndex.delete(sessionId);
  if (room && room.clients.size === 0) {
    rooms.delete(roomId);
  }
  const peers = room ? getPeers(room) : [];
  const participants = room ? getParticipants(room) : [];
  return {
    role,
    clientId: sessionId,
    peers,
    participants,
    roomId,
    count: room ? room.clients.size : 0,
  };
}

/**
 * 向房间内广播消息（可排除某个 ws，通常用于不发回发送者）。
 * @param {string} roomId
 * @param {string} type WS 事件名
 * @param {object} payload 消息载荷
 * @param {import('ws').WebSocket} [exceptWs] 需要排除的客户端
 */
export function broadcast(roomId, type, payload, exceptWs) {
  const room = rooms.get(roomId);
  if (!room) return;
  const data = JSON.stringify({ type, ...payload });
  for (const client of room.clients.values()) {
    if (client.ws === exceptWs) continue;
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(data);
    }
  }
}

/** 查询房间信息 */
export function getRoom(roomId) {
  return rooms.get(roomId) || null;
}

/** 查询房间在线人数快照，不暴露 ws 实例 */
export function getRoomSnapshot(roomId) {
  const room = rooms.get(roomId);
  if (!room) {
    return {
      roomId,
      region: '',
      peers: [],
      participants: [],
      roomCount: 0,
      lawyerCount: 0,
    };
  }

  const peers = getPeers(room);
  const participants = getParticipants(room);
  return {
    roomId: room.roomId,
    region: room.region,
    peers,
    participants,
    roomCount: room.clients.size,
    lawyerCount: peers.filter((role) => role === 'lawyer').length,
  };
}
