import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as roomService from '../../services/roomService.js';

test('createRoom 生成 12 位 URL-safe roomId 且结构完整', () => {
  const room = roomService.createRoom('北京');
  assert.equal(typeof room.roomId, 'string');
  assert.equal(room.roomId.length, 12);
  assert.match(room.roomId, /^[A-Za-z0-9_-]+$/, 'roomId 应为 URL-safe 字符');
  assert.equal(room.region, '北京');
  assert.equal(typeof room.createdAt, 'number');
});

test('createRoom 多次调用生成唯一 roomId（无碰撞）', () => {
  const ids = new Set();
  const N = 200;
  for (let i = 0; i < N; i++) ids.add(roomService.createRoom('上海').roomId);
  assert.equal(ids.size, N);
});

test('getRoom 查询存在房间返回对象，不存在返回 null', () => {
  const room = roomService.createRoom('广州');
  const got = roomService.getRoom(room.roomId);
  assert.ok(got);
  assert.equal(got.roomId, room.roomId);
  assert.equal(roomService.getRoom('not_exist_room'), null);
});
