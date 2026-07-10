import { Box, Typography } from '@mui/material';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import type { ChatParticipant } from '../types';

interface Props {
  online?: Record<string, boolean>;
  typing?: Record<string, boolean>;
  peers?: string[];
  participants?: ChatParticipant[];
}

/**
 * 在线状态展示：根据律师是否在线 / 正在输入展示不同文案与颜色。
 */
export default function OnlineStatus({
  online = {},
  typing = {},
  peers = [],
  participants = [],
}: Props) {
  const onlineCount = Object.values(online).filter(Boolean).length;
  const roomCount = Math.max(participants.length || peers.length || onlineCount, 1);
  const lawyerCount =
    participants.filter((participant) => participant.role === 'lawyer').length ||
    peers.filter((peer) => peer === 'lawyer').length;
  const lawyerIds = new Set(
    participants
      .filter((participant) => participant.role === 'lawyer')
      .map((participant) => participant.clientId)
  );
  const lawyerOnline = lawyerCount > 0 || online['lawyer'];
  const lawyerTyping =
    lawyerOnline &&
    Object.entries(typing).some(([clientId, isTyping]) =>
      Boolean(isTyping && (lawyerIds.has(clientId) || clientId === 'lawyer'))
    );
  const statusText = lawyerOnline
    ? lawyerTyping
      ? `律师在线 · 正在输入… · 当前 ${roomCount} 人在聊天室`
      : `${lawyerCount || 1} 名律师已接入 · 当前 ${roomCount} 人在聊天室`
    : `等待律师接入… · 当前 ${roomCount} 人在聊天室`;

  return (
    <Box className="flex items-center gap-1.5 text-sm text-gray-500">
      <FiberManualRecordIcon
        sx={{ fontSize: 12, color: lawyerOnline ? '#16a34a' : '#cbd5e1' }}
      />
      <Typography variant="caption">{statusText}</Typography>
    </Box>
  );
}
