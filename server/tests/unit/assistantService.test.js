import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createLawyerJoinedMessage,
  createSensitiveReminderMessage,
  detectSensitiveContent,
} from '../../services/assistantService.js';

test('detectSensitiveContent 能识别联系方式类敏感词', () => {
  const hit = detectSensitiveContent('我们加微信继续聊');
  assert.equal(hit.reason, 'contact');
  assert.equal(hit.label, '联系方式');
});

test('detectSensitiveContent 无敏感词时返回 null', () => {
  assert.equal(detectSensitiveContent('请详细描述合同签订时间'), null);
});

test('createSensitiveReminderMessage 命中后返回 AI 助手 warning 消息', () => {
  const message = createSensitiveReminderMessage('可以私下转账处理');
  assert.equal(message.from, 'assistant');
  assert.equal(message.fromId, 'ai-assistant');
  assert.equal(message.assistant, true);
  assert.equal(message.level, 'warning');
  assert.equal(message.reason, 'private_trade');
  assert.match(message.content, /私下交易或转账/);
});

test('createLawyerJoinedMessage 注册律师包含姓名地区和在线人数', () => {
  const message = createLawyerJoinedMessage({
    displayName: '张律师',
    region: '北京',
    lawyerCount: 1,
  });
  assert.equal(message.level, 'info');
  assert.equal(message.reason, 'lawyer_joined');
  assert.match(message.content, /张律师（北京）已加入交流室/);
  assert.match(message.content, /当前已有 1 位律师在线/);
});

test('createLawyerJoinedMessage 匿名律师使用地区兜底', () => {
  const message = createLawyerJoinedMessage({
    displayName: '',
    region: '北京',
    lawyerCount: 1,
  });
  assert.equal(message.content, 'AI助手：一位北京律师已加入交流室。');
});

