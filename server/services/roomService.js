import { nanoid } from 'nanoid';

/**
 * 房间服务：基于内存 Map 维护聊天室。
 * MVP 阶段无需持久化，进程重启即清空。
 */

/** roomId -> { roomId, region, createdAt } */
const rooms = new Map();

/**
 * 创建聊天室，生成 URL 安全的 12 位 roomId（nanoid）。
 * @param {string} region 地区
 * @returns {{roomId:string, region:string, createdAt:number}}
 */
export function createRoom(region) {
  const roomId = nanoid(12);
  const room = { roomId, region, createdAt: Date.now() };
  rooms.set(roomId, room);
  return room;
}

/**
 * 查询房间，不存在返回 null。
 * @param {string} roomId
 * @returns {{roomId:string, region:string, createdAt:number}|null}
 */
export function getRoom(roomId) {
  return rooms.get(roomId) || null;
}
