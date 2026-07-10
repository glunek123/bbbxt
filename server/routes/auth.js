import { Router } from 'express';
import * as authService from '../services/authService.js';

const router = Router();

function getBearerToken(req) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : '';
}

router.post('/login', (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username.trim() || !password) {
    return res
      .status(400)
      .json({ code: 1, data: null, message: '请输入账号和密码' });
  }

  const session = authService.login(username, password);
  if (!session) {
    return res
      .status(401)
      .json({ code: 2, data: null, message: '账号或密码错误' });
  }

  return res.json({ code: 0, data: session, message: '登录成功' });
});

router.get('/me', (req, res) => {
  const session = authService.getSession(getBearerToken(req));
  if (!session) {
    return res
      .status(401)
      .json({ code: 1, data: null, message: '登录状态已失效' });
  }

  return res.json({
    code: 0,
    data: { user: session.user },
    message: 'ok',
  });
});

router.post('/logout', (req, res) => {
  authService.logout(getBearerToken(req));
  return res.json({ code: 0, data: null, message: '已退出登录' });
});

export default router;
