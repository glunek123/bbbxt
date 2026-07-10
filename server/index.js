import express from 'express';
import cors from 'cors';
import http from 'http';
import { PORT, CLIENT_ORIGIN } from './config.js';
import authRouter from './routes/auth.js';
import notifyRouter from './routes/notify.js';
import paymentRouter from './routes/payment.js';
import systemNotificationsRouter from './routes/systemNotifications.js';
import roomsRouter from './routes/rooms.js';
import { initWebSocket } from './ws/server.js';

const app = express();

// 允许前端来源跨域（开发期 CLIENT_ORIGIN 默认 http://localhost:5173）
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// 挂载 REST 路由
app.use('/api', authRouter);
app.use('/api', notifyRouter);
app.use('/api', paymentRouter);
app.use('/api', systemNotificationsRouter);
app.use('/api', roomsRouter);

// 创建 HTTP server 并挂载 WebSocket（同端口、路径 /ws）
const server = http.createServer(app);
initWebSocket(server);

server.listen(PORT, () => {
  console.log(`[百小通] 后端服务已启动: http://localhost:${PORT}`);
  console.log(`[百小通] WebSocket 路径: ws://localhost:${PORT}/ws`);
});
