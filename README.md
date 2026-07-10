# 百小通 · 律师联系平台 (MVP)

地区 -> 通知在线律师 -> 实时聊天。

## 技术栈

- 前端：Vite5 + React18 + TypeScript + MUI v5 + Tailwind3 + react-router-dom v6
- 后端：Node18 + Express4 + ws8 + nanoid5 + cors
- 单仓库前后端分离，根目录一条命令同时启动两端

## 目录结构

```
baixiaotong/
├── package.json        # 根：concurrently 启动脚本
├── server/             # 后端 (Node + Express + ws，ESM)
└── client/             # 前端 (Vite + React + TS)
```

## 快速开始

```bash
npm run install:all
npm run dev
```

启动后访问：http://localhost:5173

## 本地联调核心闭环

1. 首页输入地区（如 `北京`），点击提交。
2. 进入通知页，看到「正在通知北京的律师…」与递增进度。
3. 点击「进入聊天室」，在新标签页打开同一聊天室 URL，把 `role=user` 改为 `role=lawyer`，即可实时互发消息。
4. 任一方点击「结束咨询」或关闭页面，均会离开房间并返回首页。
5. 后端控制台会打印含聊天室链接的短信内容（MVP 降级为 console.log）。

## 约定

- REST 信封：`{ code, data, message }`，`code === 0` 表示成功
- WebSocket 地址：`/ws`（开发期经 Vite 代理）；连接后首条消息必须为 `join`
- `roomId` 由 `nanoid(12)` 生成，URL 安全、不可猜测
- 律师 `phone` / `name` 绝不下发前端，前端仅展示「在线律师」
- 地区精确匹配（忽略前后空白）
- 短信链接：`${CLIENT_ORIGIN}/chat?roomId=${roomId}&role=lawyer`
