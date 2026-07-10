import type {
  ApiResponse,
  LoginResponse,
  MarkNotificationReadResponse,
  MeResponse,
  NotifyResponse,
  PaymentResponse,
  RoomStatusResponse,
  SystemNotificationsResponse,
} from '../types';

/** REST 基础路径（开发期经 Vite 代理到后端 3001） */
const BASE = '/api';
export const AUTH_STORAGE_KEY = 'baixiaotong.auth';

function getStoredToken() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return '';
    return JSON.parse(raw)?.token || '';
  } catch {
    return '';
  }
}

function authHeader(token = getStoredToken()): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function readJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return readJson<LoginResponse>(res);
}

export async function me(token?: string): Promise<MeResponse> {
  const res = await fetch(`${BASE}/me`, {
    headers: authHeader(token),
  });
  return readJson<MeResponse>(res);
}

export async function logout(token?: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE}/logout`, {
    method: 'POST',
    headers: authHeader(token),
  });
  return readJson<ApiResponse<null>>(res);
}

/**
 * 提交地区，请求后端通知该地区在线律师并创建聊天室。
 * @param {string} region 用户所在地区
 * @returns {Promise<NotifyResponse>} 统一信封
 */
export async function notify(region: string): Promise<NotifyResponse> {
  const res = await fetch(`${BASE}/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ region }),
  });
  return readJson<NotifyResponse>(res);
}

export async function createPayment(
  roomId: string,
  region: string,
  shouldFail = false
): Promise<PaymentResponse> {
  const res = await fetch(`${BASE}/payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ roomId, region, shouldFail }),
  });
  return readJson<PaymentResponse>(res);
}

export async function getPayment(paymentId: string): Promise<PaymentResponse> {
  const res = await fetch(`${BASE}/payments/${encodeURIComponent(paymentId)}`, {
    headers: authHeader(),
  });
  return readJson<PaymentResponse>(res);
}

export async function getSystemNotifications(): Promise<SystemNotificationsResponse> {
  const res = await fetch(`${BASE}/system-notifications`, {
    headers: authHeader(),
  });
  return readJson<SystemNotificationsResponse>(res);
}

export async function markSystemNotificationRead(
  notificationId: string
): Promise<MarkNotificationReadResponse> {
  const res = await fetch(
    `${BASE}/system-notifications/${encodeURIComponent(notificationId)}/read`,
    {
      method: 'POST',
      headers: authHeader(),
    }
  );
  return readJson<MarkNotificationReadResponse>(res);
}

export async function getRoomStatus(roomId: string): Promise<RoomStatusResponse> {
  const res = await fetch(`${BASE}/rooms/${encodeURIComponent(roomId)}/status`, {
    headers: authHeader(),
  });
  return readJson<RoomStatusResponse>(res);
}
