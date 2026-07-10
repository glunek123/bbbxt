import { Router } from 'express';
import * as paymentService from '../services/paymentService.js';

const router = Router();

router.post('/payments', (req, res) => {
  const roomId = typeof req.body?.roomId === 'string' ? req.body.roomId.trim() : '';
  const region = typeof req.body?.region === 'string' ? req.body.region.trim() : '';
  const shouldFail = req.body?.shouldFail === true;

  if (!roomId) {
    return res
      .status(400)
      .json({ code: 1, data: null, message: 'roomId 不能为空' });
  }

  const payment = paymentService.createPayment({ roomId, region, shouldFail });
  return res.json({ code: 0, data: payment, message: '支付单已创建' });
});

router.get('/payments/:paymentId', (req, res) => {
  const payment = paymentService.getPayment(req.params.paymentId);

  if (!payment) {
    return res
      .status(404)
      .json({ code: 1, data: null, message: '支付单不存在' });
  }

  return res.json({ code: 0, data: payment, message: 'ok' });
});

export default router;
