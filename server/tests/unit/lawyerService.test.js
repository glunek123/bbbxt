import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as lawyerService from '../../services/lawyerService.js';

test('queryByRegion 精确匹配地区', () => {
  const bj = lawyerService.queryByRegion('北京');
  assert.equal(bj.length, 2);
  for (const l of bj) assert.equal(l.region, '北京');
});

test('queryByRegion 只返回 available 律师（busy 被过滤）', () => {
  const bj = lawyerService.queryByRegion('北京');
  const ids = bj.map((l) => l.id);
  assert.ok(ids.includes('L001')); // 张律师 available
  assert.ok(ids.includes('L006')); // 赵律师 available
  assert.ok(!ids.includes('L002')); // 李律师 busy 必须排除
});

test('queryByRegion 自动 trim 前后空白', () => {
  const bj = lawyerService.queryByRegion('  北京  ');
  assert.equal(bj.length, 2);
});

test('queryByRegion 精确匹配：未启用别名时「北京市」不匹配「北京」', () => {
  assert.equal(lawyerService.queryByRegion('北京市').length, 0);
});

test('queryByRegion 各地区计数正确', () => {
  assert.equal(lawyerService.queryByRegion('上海').length, 1); // L003
  assert.equal(lawyerService.queryByRegion('广州').length, 1); // L004
  assert.equal(lawyerService.queryByRegion('深圳').length, 0); // 无数据
});

test('queryByRegion 为内部短信使用，返回对象含 name/phone（敏感字段由 notify 接口裁剪，不下发前端）', () => {
  const bj = lawyerService.queryByRegion('北京');
  assert.equal(bj[0].name, '张律师');
  assert.equal(bj[0].phone, '13800000001');
});
