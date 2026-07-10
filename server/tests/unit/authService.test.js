import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as authService from '../../services/authService.js';

test('login 使用正确账号密码返回会话且不泄露密码', () => {
  const session = authService.login('demo', '123456');

  assert.ok(session?.token);
  assert.equal(session.user.username, 'demo');
  assert.equal(session.user.displayName, '体验用户');
  assert.equal(session.user.role, 'user');
  assert.equal('password' in session.user, false);
  assert.deepEqual(authService.getSession(session.token), session);
});

test('login 拒绝错误账号密码，logout 清理会话', () => {
  assert.equal(authService.login('demo', 'wrong'), null);

  const session = authService.login(' demo ', '123456');
  assert.ok(session);
  assert.equal(authService.logout(session.token), true);
  assert.equal(authService.getSession(session.token), null);
});

test('findUserByLawyerId 返回注册律师账号且不泄露密码', () => {
  const user = authService.findUserByLawyerId('L001');

  assert.equal(user.username, 'lawyer_zhang');
  assert.equal(user.role, 'lawyer');
  assert.equal(user.lawyerId, 'L001');
  assert.equal('password' in user, false);
  assert.equal(authService.findUserByLawyerId('L006'), null);
});
