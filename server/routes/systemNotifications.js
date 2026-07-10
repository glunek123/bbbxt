import { Router } from 'express';
import * as authService from '../services/authService.js';
import * as systemNotificationService from '../services/systemNotificationService.js';

const router = Router();

function getBearerToken(req) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : '';
}

function requireSession(req, res) {
  const session = authService.getSession(getBearerToken(req));
  if (!session) {
    res.status(401).json({ code: 1, data: null, message: '登录状态已失效' });
    return null;
  }
  return session;
}

router.get('/system-notifications', (req, res) => {
  const session = requireSession(req, res);
  if (!session) return;

  const data = systemNotificationService.listForUser(session.user.id);
  return res.json({ code: 0, data, message: 'ok' });
});

router.post('/system-notifications/:id/read', (req, res) => {
  const session = requireSession(req, res);
  if (!session) return;

  const notification = systemNotificationService.markRead(
    session.user.id,
    req.params.id
  );

  if (!notification) {
    return res
      .status(404)
      .json({ code: 2, data: null, message: '通知不存在' });
  }

  const { unreadCount } = systemNotificationService.listForUser(session.user.id);
  return res.json({
    code: 0,
    data: { notification, unreadCount },
    message: '已读',
  });
});

export default router;
