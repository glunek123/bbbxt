import { Router } from 'express';
import * as lawyerService from '../services/lawyerService.js';
import * as roomService from '../services/roomService.js';
import * as smsService from '../services/smsService.js';
import * as authService from '../services/authService.js';
import * as systemNotificationService from '../services/systemNotificationService.js';

const router = Router();

/**
 * POST /api/notify
 * 请求体: { region: string }
 * 流程: 校验 region -> 查询该地区在线律师 -> 创建房间 -> 批量发送短信(降级 console)
 * 返回统一信封: { code, data: { roomId, region, notifiedCount }, message }
 */
router.post('/notify', (req, res) => {
  try {
    const region =
      typeof req.body?.region === 'string' ? req.body.region.trim() : '';
    if (!region) {
      return res
        .status(400)
        .json({ code: 1, data: null, message: 'region 不能为空' });
    }

    const lawyers = lawyerService.queryByRegion(region);
    const room = roomService.createRoom(region);
    const notifiedCount = smsService.sendBatch(lawyers, room.roomId);
    let platformNotifiedCount = 0;

    for (const lawyer of lawyers) {
      const registeredUser = authService.findUserByLawyerId(lawyer.id);
      if (!registeredUser) continue;

      const notification = systemNotificationService.createChatInviteNotification({
        recipientUserId: registeredUser.id,
        roomId: room.roomId,
        region,
      });
      if (notification) platformNotifiedCount += 1;
    }

    return res.json({
      code: 0,
      data: { roomId: room.roomId, region, notifiedCount, platformNotifiedCount },
      message: `已短信通知 ${region} 的 ${notifiedCount} 位在线律师，其中 ${platformNotifiedCount} 位注册律师已收到平台通知`,
    });
  } catch (err) {
    console.error('[notify] 处理失败:', err);
    return res
      .status(500)
      .json({ code: 2, data: null, message: '服务器内部错误' });
  }
});

/** GET /api/health 健康检查 */
router.get('/health', (_req, res) => {
  res.json({ code: 0, data: { status: 'ok' }, message: 'healthy' });
});

export default router;
