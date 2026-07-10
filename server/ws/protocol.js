/**
 * WebSocket 协议定义与入站消息校验。
 * 客户端 -> 服务端: join / msg / typing / leave
 * 服务端 -> 客户端: joined / peerJoined / peerLeft / msg / typing / status / system / error
 */

export const WS_EVENTS = {
  CLIENT: {
    JOIN: 'join',
    MSG: 'msg',
    TYPING: 'typing',
    LEAVE: 'leave',
  },
  SERVER: {
    JOINED: 'joined',
    PEER_JOINED: 'peerJoined',
    PEER_LEFT: 'peerLeft',
    MSG: 'msg',
    TYPING: 'typing',
    STATUS: 'status',
    SYSTEM: 'system',
    ERROR: 'error',
  },
};

/**
 * 校验客户端入站消息的合法性。
 * @param {any} msg 解析后的消息对象
 * @returns {{ok:boolean, error?:string}}
 */
export function validateIncoming(msg) {
  if (!msg || typeof msg !== 'object') {
    return { ok: false, error: '消息格式错误' };
  }
  const { type } = msg;
  switch (type) {
    case WS_EVENTS.CLIENT.JOIN:
      if (!msg.roomId || !msg.role) {
        return { ok: false, error: 'join 需要 roomId 和 role' };
      }
      if (msg.token != null && typeof msg.token !== 'string') {
        return { ok: false, error: 'join.token 必须为字符串' };
      }
      return { ok: true };
    case WS_EVENTS.CLIENT.MSG:
      if (typeof msg.content !== 'string' || !msg.content.trim()) {
        return { ok: false, error: 'msg.content 不能为空' };
      }
      return { ok: true };
    case WS_EVENTS.CLIENT.TYPING:
      if (typeof msg.isTyping !== 'boolean') {
        return { ok: false, error: 'typing.isTyping 必须为布尔值' };
      }
      return { ok: true };
    case WS_EVENTS.CLIENT.LEAVE:
      return { ok: true };
    default:
      return { ok: false, error: `未知的消息类型: ${type}` };
  }
}
