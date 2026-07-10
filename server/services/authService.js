import { nanoid } from 'nanoid';

const users = [
  {
    id: 'u-demo',
    username: 'demo',
    password: '123456',
    displayName: '体验用户',
    role: 'user',
  },
  {
    id: 'u-lawyer-zhang',
    username: 'lawyer_zhang',
    password: '123456',
    displayName: '张律师',
    role: 'lawyer',
    lawyerId: 'L001',
  },
  {
    id: 'u-lawyer-wang',
    username: 'lawyer_wang',
    password: '123456',
    displayName: '王律师',
    role: 'lawyer',
    lawyerId: 'L003',
  },
];

const sessions = new Map();

function toPublicUser(user) {
  const publicUser = {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };
  if (user.lawyerId) publicUser.lawyerId = user.lawyerId;
  return publicUser;
}

export function login(username, password) {
  const normalizedUsername = String(username || '').trim();
  const normalizedPassword = String(password || '');

  const user = users.find(
    (item) =>
      item.username === normalizedUsername &&
      item.password === normalizedPassword
  );

  if (!user) return null;

  const token = nanoid(32);
  const session = {
    token,
    user: toPublicUser(user),
    createdAt: Date.now(),
  };

  sessions.set(token, session);
  return session;
}

export function getSession(token) {
  if (!token) return null;
  return sessions.get(token) || null;
}

export function findUserByLawyerId(lawyerId) {
  if (!lawyerId) return null;
  const user = users.find((item) => item.lawyerId === lawyerId);
  return user ? toPublicUser(user) : null;
}

export function logout(token) {
  if (!token) return false;
  return sessions.delete(token);
}
