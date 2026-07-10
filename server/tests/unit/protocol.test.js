import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WS_EVENTS, validateIncoming } from '../../ws/protocol.js';

const { JOIN, MSG, TYPING, LEAVE } = WS_EVENTS.CLIENT;

test('validateIncoming join 合法', () => {
  assert.deepEqual(validateIncoming({ type: JOIN, roomId: 'r1', role: 'user' }), { ok: true });
});

test('validateIncoming join 允许可选 token', () => {
  assert.deepEqual(
    validateIncoming({ type: JOIN, roomId: 'r1', role: 'lawyer', token: 'abc' }),
    { ok: true }
  );
});

test('validateIncoming join token 非字符串不合法', () => {
  assert.equal(
    validateIncoming({ type: JOIN, roomId: 'r1', role: 'lawyer', token: 123 }).ok,
    false
  );
});

test('validateIncoming join 缺少 roomId 不合法', () => {
  assert.equal(validateIncoming({ type: JOIN, role: 'user' }).ok, false);
});

test('validateIncoming join 缺少 role 不合法', () => {
  assert.equal(validateIncoming({ type: JOIN, roomId: 'r1' }).ok, false);
});

test('validateIncoming msg 合法', () => {
  assert.deepEqual(validateIncoming({ type: MSG, content: '你好' }), { ok: true });
});

test('validateIncoming msg content 仅空白不合法', () => {
  assert.equal(validateIncoming({ type: MSG, content: '   ' }).ok, false);
});

test('validateIncoming msg content 非字符串不合法', () => {
  assert.equal(validateIncoming({ type: MSG, content: 123 }).ok, false);
});

test('validateIncoming typing 合法（true/false）', () => {
  assert.deepEqual(validateIncoming({ type: TYPING, isTyping: true }), { ok: true });
  assert.deepEqual(validateIncoming({ type: TYPING, isTyping: false }), { ok: true });
});

test('validateIncoming typing isTyping 非布尔不合法', () => {
  assert.equal(validateIncoming({ type: TYPING, isTyping: 1 }).ok, false);
  assert.equal(validateIncoming({ type: TYPING }).ok, false);
});

test('validateIncoming leave 合法', () => {
  assert.deepEqual(validateIncoming({ type: LEAVE }), { ok: true });
});

test('validateIncoming 未知类型不合法', () => {
  assert.equal(validateIncoming({ type: 'foobar' }).ok, false);
});

test('validateIncoming 非对象入参不合法', () => {
  assert.equal(validateIncoming(null).ok, false);
  assert.equal(validateIncoming('string').ok, false);
  assert.equal(validateIncoming(undefined).ok, false);
});
