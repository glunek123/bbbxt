import { Box, Paper, Typography } from '@mui/material';
import type { ChatMessage } from '../types';

interface Props {
  message: ChatMessage;
}

/**
 * 消息气泡：根据 self 判断左右（自己的消息靠右，对方靠左）；system 消息居中。
 */
export default function MessageBubble({ message }: Props) {
  if (message.system) {
    if (message.assistant) {
      const warning = message.level === 'warning';
      const content = message.content.replace(/^AI助手[:：]\s*/, '');

      return (
        <Box className="flex justify-center my-3">
          <Box
            sx={{
              width: 'min(100%, 520px)',
              borderRadius: '16px',
              border: warning
                ? '1px solid rgba(221, 107, 32, 0.24)'
                : '1px solid rgba(7, 82, 159, 0.18)',
              backgroundColor: warning ? '#fff7ed' : '#eef6ff',
              px: 1.6,
              py: 1.25,
              boxShadow: warning
                ? '0 10px 24px rgba(221, 107, 32, 0.08)'
                : '0 10px 24px rgba(7, 82, 159, 0.08)',
            }}
          >
            <Typography
              component="div"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: '999px',
                backgroundColor: warning ? '#fed7aa' : '#d9ebff',
                color: warning ? '#9a3412' : '#07529f',
                px: 1,
                py: 0.25,
                fontSize: 12,
                fontWeight: 900,
                letterSpacing: 0,
                mb: 0.6,
              }}
            >
              AI 助手
            </Typography>
            <Typography
              sx={{
                color: warning ? '#7c2d12' : '#19324f',
                fontSize: 14,
                fontWeight: 800,
                lineHeight: 1.45,
                letterSpacing: 0,
              }}
            >
              {content}
            </Typography>
          </Box>
        </Box>
      );
    }

    return (
      <div className="flex justify-center my-2">
        <Typography
          variant="caption"
          className="text-gray-500 bg-gray-100 px-3 py-1 rounded-full"
        >
          {message.content}
        </Typography>
      </div>
    );
  }

  return (
    <div className={`flex my-2 ${message.self ? 'justify-end' : 'justify-start'}`}>
      <Paper
        elevation={1}
        className={`px-3 py-2 max-w-[85%] break-words ${
          message.self ? 'bg-blue-500 text-white' : 'bg-white text-gray-800'
        }`}
      >
        <Typography variant="body2" className="whitespace-pre-wrap break-words">
          {message.content}
        </Typography>
      </Paper>
    </div>
  );
}
