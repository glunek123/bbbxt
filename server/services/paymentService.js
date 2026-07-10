import { nanoid } from 'nanoid';

const payments = new Map();
const AUTO_SETTLE_MS = 1500;

function settleIfReady(payment) {
  if (!payment || payment.status !== 'pending') return payment || null;

  if (Date.now() - payment.createdAt >= AUTO_SETTLE_MS) {
    payment.status = payment.shouldFail ? 'failed' : 'success';
    payment.updatedAt = Date.now();
  }

  return payment;
}

function toPublicPayment(payment) {
  if (!payment) return null;

  const { shouldFail: _shouldFail, ...publicPayment } = payment;
  return publicPayment;
}

export function createPayment({ roomId, region = '', shouldFail = false }) {
  const payment = {
    paymentId: nanoid(12),
    roomId,
    region,
    amountFen: 100,
    status: 'pending',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    shouldFail: Boolean(shouldFail),
  };

  payments.set(payment.paymentId, payment);
  return toPublicPayment(payment);
}

export function getPayment(paymentId) {
  const payment = settleIfReady(payments.get(paymentId));
  return toPublicPayment(payment);
}
