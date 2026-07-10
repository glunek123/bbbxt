import { useCallback, useEffect, useRef, useState } from 'react';
import { chatSocket } from '../ws/chatSocket';
import type { ChatMessage, ChatParticipant } from '../types';

/** 生成本地临时消息 ID（乐观渲染用），与后端下发的 ID 区分 */
let localSeq = 0;
function localId(): string {
  localSeq += 1;
  return `local-${Date.now()}-${localSeq}`;
}

/**
 * 聊天室状态 Hook：管理消息列表、在线 peers、输入中状态、在线状态，
 * 并订阅 chatSocket 的各类事件。
 *
 * @param {string} roomId
 * @param {string} role 当前用户角色（user / lawyer）
 * @param {string} token 当前登录 token，用于服务端识别注册律师身份
 */
export function useChatRoom(roomId: string, role: string, token = '') {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [peers, setPeers] = useState<string[]>([]);
  const [participants, setParticipants] = useState<ChatParticipant[]>([]);
  const [typing, setTyping] = useState<Record<string, boolean>>({});
  const [online, setOnline] = useState<Record<string, boolean>>({});

  // 用 ref 保存最新 role，避免闭包拿到旧值
  const roleRef = useRef(role);
  const clientIdRef = useRef('');
  roleRef.current = role;

  useEffect(() => {
    chatSocket.connect(roomId, role, token);

    const offJoined = chatSocket.on('joined', (p: any) => {
      clientIdRef.current = p.clientId || '';
      setPeers(p.peers ?? []);
      setParticipants(p.participants ?? []);
      setOnline((o) => ({
        ...o,
        [p.clientId || roleRef.current]: true,
      }));
    });
    const offPeerJoined = chatSocket.on('peerJoined', (p: any) => {
      const nextPeers = p.peers ?? [];
      setPeers(nextPeers);
      setParticipants(p.participants ?? []);
      if (p.role) {
        setOnline((o) => ({ ...o, [p.clientId || p.role]: true }));
      }
    });
    const offPeerLeft = chatSocket.on('peerLeft', (p: any) => {
      setPeers(p.peers ?? []);
      setParticipants(p.participants ?? []);
      if (p.role) {
        setOnline((o) => ({ ...o, [p.clientId || p.role]: false }));
      }
      if (p.role === 'lawyer') {
        setMessages((m) => [
          ...m,
          {
            id: localId(),
            from: 'system',
            content: '律师已离开聊天室',
            timestamp: Date.now(),
            self: false,
            system: true,
          },
        ]);
      }
    });
    const offMsg = chatSocket.on('msg', (p: any) => {
      setMessages((m) => [
        ...m,
        {
          id: p.id,
          from: p.from,
          fromId: p.fromId,
          content: p.content,
          timestamp: p.timestamp,
          self: p.fromId ? p.fromId === clientIdRef.current : p.from === roleRef.current,
        },
      ]);
    });
    const offTyping = chatSocket.on('typing', (p: any) => {
      setTyping((t) => ({ ...t, [p.fromId || p.from]: p.isTyping }));
    });
    const offStatus = chatSocket.on('status', (p: any) => {
      setOnline((o) => ({ ...o, [p.fromId || p.from]: p.online }));
    });
    const offSystem = chatSocket.on('system', (p: any) => {
      setMessages((m) => [
        ...m,
        {
          id: p.id || localId(),
          from: p.from || 'assistant',
          fromId: p.fromId,
          content: p.content,
          timestamp: p.timestamp || Date.now(),
          self: false,
          system: true,
          assistant: Boolean(p.assistant),
          level: p.level,
          reason: p.reason,
        },
      ]);
    });
    const offError = chatSocket.on('error', (p: any) => {
      setMessages((m) => [
        ...m,
        {
          id: localId(),
          from: 'system',
          content: `[错误] ${p.message}`,
          timestamp: Date.now(),
          self: false,
          system: true,
        },
      ]);
    });

    return () => {
      offJoined();
      offPeerJoined();
      offPeerLeft();
      offMsg();
      offTyping();
      offStatus();
      offSystem();
      offError();
    };
  }, [roomId, role, token]);

  /** 发送文本消息（本地乐观渲染 + 下发服务端广播给其他人） */
  const sendMessage = useCallback((content: string) => {
    const id = localId();
    const ts = Date.now();
    setMessages((m) => [
      ...m,
      { id, from: roleRef.current, content, timestamp: ts, self: true },
    ]);
    chatSocket.send('msg', { content });
  }, []);

  /** 发送「正在输入」状态 */
  const sendTyping = useCallback((isTyping: boolean) => {
    chatSocket.send('typing', { isTyping });
  }, []);

  /** 离开聊天室并关闭连接 */
  const leave = useCallback(() => {
    chatSocket.close();
  }, []);

  return {
    messages,
    peers,
    participants,
    typing,
    online,
    sendMessage,
    sendTyping,
    leave,
  };
}
