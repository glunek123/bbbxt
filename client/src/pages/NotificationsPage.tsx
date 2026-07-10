import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PageContainer from '../components/PageContainer';
import AppButton from '../components/AppButton';
import {
  getSystemNotifications,
  markSystemNotificationRead,
} from '../api/client';
import type { SystemNotification } from '../types';

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setError('');
      try {
        const res = await getSystemNotifications();
        if (!active) return;
        if (res.code === 0 && res.data) {
          setNotifications(res.data.notifications);
        } else {
          setError(res.message || '通知加载失败');
        }
      } catch {
        if (active) setError('网络异常，请稍后重试');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const enterChat = async (notification: SystemNotification) => {
    try {
      await markSystemNotificationRead(notification.id);
    } catch {
      /* 即使已读更新失败，也允许律师进入聊天室处理咨询。 */
    }

    navigate(
      `/chat-entry?roomId=${encodeURIComponent(
        notification.roomId
      )}&role=${encodeURIComponent(notification.role)}`
    );
  };

  return (
    <PageContainer className="max-w-[860px]">
      <Box
        sx={{
          width: '100%',
          borderRadius: '28px',
          border: '1px solid #d9d9d2',
          backgroundColor: '#ffffff',
          px: { xs: 3, sm: 4 },
          py: { xs: 4, sm: 5 },
        }}
      >
        <Box className="flex items-center gap-3 mb-4">
          <NotificationsIcon sx={{ color: '#07529f', fontSize: 34 }} />
          <Typography
            component="h1"
            sx={{
              color: '#000000',
              fontSize: { xs: 34, sm: 44 },
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: 0,
            }}
          >
            系统通知
          </Typography>
        </Box>

        {loading ? (
          <Box className="flex justify-center py-10">
            <CircularProgress sx={{ color: '#07529f' }} />
          </Box>
        ) : error ? (
          <Typography sx={{ color: '#c83f27', fontSize: 18 }}>{error}</Typography>
        ) : notifications.length === 0 ? (
          <Typography sx={{ color: '#6e6f6a', fontSize: 18 }}>
            暂无系统通知
          </Typography>
        ) : (
          <Box sx={{ display: 'grid', gap: 2 }}>
            {notifications.map((notification) => (
              <Box
                key={notification.id}
                sx={{
                  borderRadius: '16px',
                  border: notification.read
                    ? '1px solid #deded8'
                    : '2px solid #07529f',
                  backgroundColor: notification.read ? '#f7f8f5' : '#eef6ff',
                  p: { xs: 2, sm: 2.5 },
                  display: 'grid',
                  gap: 1.5,
                }}
              >
                <Box className="flex items-start justify-between gap-3 flex-wrap">
                  <Box className="min-w-0">
                    <Typography
                      sx={{
                        color: '#111111',
                        fontSize: { xs: 20, sm: 22 },
                        fontWeight: 900,
                        lineHeight: 1.25,
                        letterSpacing: 0,
                      }}
                    >
                      {notification.title}
                    </Typography>
                    <Typography sx={{ color: '#777872', fontSize: 14, mt: 0.5 }}>
                      {formatTime(notification.createdAt)}
                    </Typography>
                  </Box>
                  {!notification.read && (
                    <Box
                      component="span"
                      sx={{
                        color: '#ffffff',
                        backgroundColor: '#07529f',
                        borderRadius: '999px',
                        px: 1.4,
                        py: 0.4,
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      未读
                    </Box>
                  )}
                </Box>

                <Typography
                  sx={{
                    color: '#30302f',
                    fontSize: { xs: 16, sm: 18 },
                    lineHeight: 1.55,
                    letterSpacing: 0,
                  }}
                >
                  {notification.content}
                </Typography>

                <Box className="flex justify-end">
                  <AppButton
                    withArrow
                    onClick={() => enterChat(notification)}
                    sx={{ minHeight: 52, color: '#07529f' }}
                  >
                    进入聊天室
                  </AppButton>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </PageContainer>
  );
}
