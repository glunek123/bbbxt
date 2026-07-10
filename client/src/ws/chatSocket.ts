/**
 * 聊天室 WebSocket 客户端（模块级单例）。
 *
 * 设计要点：
 * - 全局只有一个 WebSocket 实例，页面间跳转（notify -> chat）复用同一条连接，不中断。
 * - 连接建立后首条消息必须是 join。
 * - 对外暴露 connect / send / on / close 四个方法；消息统一为 {type, ...payload} 信封。
 */

type Listener = (payload: any) => void;

class ChatSocket {
  private ws: WebSocket | null = null;
  private roomId: string | null = null;
  private role: string | null = null;
  private token: string | null = null;
  private listeners: Map<string, Set<Listener>> = new Map();

  /** 连接（或复用）到指定房间。相同 roomId/role 且连接可用时不会重连 */
  connect(roomId: string, role: string, token = ''): void {
    const sameRoom =
      this.roomId === roomId && this.role === role && this.token === token;
    const joinPayload = token ? { roomId, role, token } : { roomId, role };
    if (
      this.ws &&
      sameRoom &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      // 复用已有连接；若已 OPEN 则补发 join，让服务端刷新 peers 并回执
      if (this.ws.readyState === WebSocket.OPEN) {
        this.send('join', joinPayload);
      }
      return;
    }

    // 关闭旧连接后新建
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        /* ignore */
      }
      this.ws = null;
    }
    this.roomId = roomId;
    this.role = role;
    this.token = token;

    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    this.ws = new WebSocket(`${proto}://${location.host}/ws`);
    this.ws.onopen = () => this.send('join', joinPayload);
    this.ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        this.emit(msg.type, msg);
      } catch {
        /* ignore parse error */
      }
    };
    this.ws.onclose = () => {
      /* 仅清理状态，不主动置 null 以免误判 */
    };
    this.ws.onerror = () => {
      /* ignore */
    };
  }

  /** 发送一条消息（type 之外的字段作为 payload 展开） */
  send(type: string, payload: Record<string, unknown> = {}): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type, ...payload }));
  }

  /** 订阅某类事件，返回取消订阅函数 */
  on(type: string, cb: Listener): () => void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(cb);
    return () => {
      this.listeners.get(type)?.delete(cb);
    };
  }

  /** 主动离开并关闭连接 */
  close(): void {
    if (this.ws) {
      try {
        this.send('leave', {});
      } catch {
        /* ignore */
      }
      this.ws.close();
    }
    this.ws = null;
    this.roomId = null;
    this.role = null;
    this.token = null;
  }

  private emit(type: string, payload: any): void {
    this.listeners.get(type)?.forEach((cb) => cb(payload));
  }
}

/** 全局单例 */
export const chatSocket = new ChatSocket();
