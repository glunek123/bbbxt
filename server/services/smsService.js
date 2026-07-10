import { CLIENT_ORIGIN } from '../config.js';

/**
 * 短信服务（MVP 降级版）。
 * 真实环境应调用短信网关，此处仅 console.log 打印每条短信内容，
 * 便于本地联调观察律师收到的聊天室链接。
 *
 * @param {Array<{id:string,region:string,status:string,name:string,phone:string}>} lawyers
 * @param {string} roomId
 * @returns {number} 实际发送条数
 */
export function sendBatch(lawyers, roomId) {
  const link = `${CLIENT_ORIGIN}/chat-entry?roomId=${roomId}&role=lawyer`;
  for (const lawyer of lawyers) {
    console.log(
      `[短信][${lawyer.region}] 致 ${lawyer.name}(${lawyer.phone}): ` +
        `您有新的咨询待接入，点击进入聊天室：${link}`
    );
  }
  return lawyers.length;
}
