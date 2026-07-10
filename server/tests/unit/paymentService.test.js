import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as paymentService from '../../services/paymentService.js';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test('createPayment 创建一元支付单并在结算后成功', async () => {
  const payment = paymentService.createPayment({
    roomId: 'room-success',
    region: '北京',
  });

  assert.equal(payment.amountFen, 100);
  assert.equal(payment.status, 'pending');

  await wait(1600);

  const settled = paymentService.getPayment(payment.paymentId);
  assert.equal(settled.status, 'success');
});

test('createPayment 支持失败状态用于前端重试提示', async () => {
  const payment = paymentService.createPayment({
    roomId: 'room-failed',
    region: '北京',
    shouldFail: true,
  });

  await wait(1600);

  const settled = paymentService.getPayment(payment.paymentId);
  assert.equal(settled.status, 'failed');
});
