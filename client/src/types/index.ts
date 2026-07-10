/**
 * 前后端共享的类型定义，与 WS 协议、REST 信封保持一致。
 */

/** 律师（仅后端内部使用，敏感字段 phone/name 不下发前端） */
export interface Lawyer {
  id: string;
  region: string;
  phone: string;
  status: 'available' | 'busy';
  name: string;
}

/** 聊天室 */
export interface Room {
  roomId: string;
  region: string;
  createdAt: number;
}

/** 聊天消息（前端展示用，self 表示是否为自己发出） */
export interface ChatMessage {
  id: string;
  from: string;
  fromId?: string;
  content: string;
  timestamp: number;
  self: boolean;
  /** 系统消息（如「律师已接入」），居中展示 */
  system?: boolean;
  /** AI 助手消息，使用独立提示样式 */
  assistant?: boolean;
  level?: 'info' | 'warning';
  reason?: string;
}

export interface ChatParticipant {
  clientId: string;
  role: string;
  displayName?: string;
  region?: string;
}

/** 客户端 -> 服务端 WS 入站消息 */
export interface WsIncoming {
  type: 'join' | 'msg' | 'typing' | 'leave';
  roomId?: string;
  role?: string;
  token?: string;
  content?: string;
  isTyping?: boolean;
}

/** 服务端 -> 客户端 WS 出站消息（联合类型） */
export type WsOutgoing =
  | {
      type: 'joined';
      roomId: string;
      role: string;
      clientId: string;
      peers: string[];
      participants: ChatParticipant[];
      roomCount: number;
      region: string;
    }
  | {
      type: 'peerJoined';
      role: string;
      clientId: string;
      peers: string[];
      participants: ChatParticipant[];
      roomCount: number;
      displayName?: string;
      region?: string;
    }
  | {
      type: 'peerLeft';
      role: string;
      clientId: string;
      peers: string[];
      participants: ChatParticipant[];
      roomCount: number;
    }
  | { type: 'msg'; id: string; from: string; fromId: string; content: string; timestamp: number }
  | { type: 'typing'; from: string; fromId: string; isTyping: boolean }
  | { type: 'status'; from: string; fromId: string; online: boolean }
  | {
      type: 'system';
      id: string;
      from: 'assistant';
      fromId: 'ai-assistant';
      content: string;
      timestamp: number;
      assistant: true;
      level: 'info' | 'warning';
      reason: string;
    }
  | { type: 'error'; message: string };

/** REST 统一信封 */
export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  role?: 'user' | 'lawyer';
  lawyerId?: string;
}

export interface AuthSession {
  token: string;
  user: User;
  createdAt: number;
}

export type LoginResponse = ApiResponse<AuthSession | null>;

export type MeResponse = ApiResponse<{ user: User } | null>;

/** POST /api/notify 的返回结构 */
export type NotifyResponse = ApiResponse<{
  roomId: string;
  region: string;
  notifiedCount: number;
  platformNotifiedCount: number;
}>;

export interface SystemNotification {
  id: string;
  type: 'chat_invite';
  title: string;
  content: string;
  roomId: string;
  role: 'lawyer';
  region: string;
  read: boolean;
  createdAt: number;
  readAt: number | null;
}

export type SystemNotificationsResponse = ApiResponse<{
  notifications: SystemNotification[];
  unreadCount: number;
}>;

export type MarkNotificationReadResponse = ApiResponse<{
  notification: SystemNotification;
  unreadCount: number;
} | null>;

export type RoomStatusResponse = ApiResponse<{
  roomId: string;
  region: string;
  peers: string[];
  participants: ChatParticipant[];
  roomCount: number;
  lawyerCount: number;
} | null>;

export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface Payment {
  paymentId: string;
  roomId: string;
  region: string;
  amountFen: number;
  status: PaymentStatus;
  createdAt: number;
  updatedAt: number;
}

export type PaymentResponse = ApiResponse<Payment | null>;
