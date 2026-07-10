import { Router } from 'express';
import * as roomManager from '../ws/roomManager.js';

const router = Router();

router.get('/rooms/:roomId/status', (req, res) => {
  const roomId =
    typeof req.params.roomId === 'string' ? req.params.roomId.trim() : '';

  if (!roomId) {
    return res
      .status(400)
      .json({ code: 1, data: null, message: 'roomId 不能为空' });
  }

  const snapshot = roomManager.getRoomSnapshot(roomId);
  return res.json({
    code: 0,
    data: snapshot,
    message: 'ok',
  });
});

export default router;
