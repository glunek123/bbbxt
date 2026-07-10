import { nanoid } from 'nanoid';

const notificationsByUserId = new Map();

function getBucket(userId) {
  if (!notificationsByUserId.has(userId)) {
    notificationsByUserId.set(userId, []);
  }
  return notificationsByUserId.get(userId);
}

function toPublicNotification(notification) {
  return {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    content: notification.content,
    roomId: notification.roomId,
    role: notification.role,
    region: notification.region,
    read: notification.read,
    createdAt: notification.createdAt,
    readAt: notification.readAt,
  };
}

export function createChatInviteNotification({ recipientUserId, roomId, region }) {
  if (!recipientUserId || !roomId) return null;

  const notification = {
    id: nanoid(12),
    recipientUserId,
    type: 'chat_invite',
    title: '新的咨询请求',
    content: `${region || '附近'}有用户发起律师咨询，请尽快接入聊天室。`,
    roomId,
    role: 'lawyer',
    region: region || '',
    read: false,
    createdAt: Date.now(),
    readAt: null,
  };

  getBucket(recipientUserId).unshift(notification);
  return toPublicNotification(notification);
}

export function listForUser(userId) {
  if (!userId) return { notifications: [], unreadCount: 0 };

  const notifications = getBucket(userId).map(toPublicNotification);
  const unreadCount = notifications.filter((item) => !item.read).length;
  return { notifications, unreadCount };
}

export function markRead(userId, notificationId) {
  if (!userId || !notificationId) return null;

  const notification = getBucket(userId).find((item) => item.id === notificationId);
  if (!notification) return null;

  if (!notification.read) {
    notification.read = true;
    notification.readAt = Date.now();
  }

  return toPublicNotification(notification);
}
