import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as systemNotificationService from '../../services/systemNotificationService.js';

test('createChatInviteNotification 为指定用户生成未读聊天室邀请', () => {
  const notification = systemNotificationService.createChatInviteNotification({
    recipientUserId: 'u-test',
    roomId: 'room-001',
    region: '北京',
  });

  assert.ok(notification.id);
  assert.equal(notification.type, 'chat_invite');
  assert.equal(notification.roomId, 'room-001');
  assert.equal(notification.role, 'lawyer');
  assert.equal(notification.region, '北京');
  assert.equal(notification.read, false);

  const data = systemNotificationService.listForUser('u-test');
  assert.equal(data.unreadCount, 1);
  assert.equal(data.notifications[0].id, notification.id);
});

test('markRead 只能将本人通知标记已读', () => {
  const notification = systemNotificationService.createChatInviteNotification({
    recipientUserId: 'u-owner',
    roomId: 'room-002',
    region: '上海',
  });

  assert.equal(
    systemNotificationService.markRead('u-other', notification.id),
    null
  );

  const read = systemNotificationService.markRead('u-owner', notification.id);
  assert.equal(read.read, true);
  assert.equal(typeof read.readAt, 'number');
  assert.equal(systemNotificationService.listForUser('u-owner').unreadCount, 0);
});
