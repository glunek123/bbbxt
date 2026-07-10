import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import PageContainer from '../components/PageContainer';
import AppButton from '../components/AppButton';

export default function ChatEntryPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const roomId = params.get('roomId') || '';
  const role = params.get('role') || 'lawyer';

  useEffect(() => {
    if (!roomId) return undefined;

    const timer = window.setTimeout(() => {
      navigate(
        `/chat?roomId=${encodeURIComponent(roomId)}&role=${encodeURIComponent(role)}`,
        { replace: true }
      );
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [navigate, role, roomId]);

  return (
    <PageContainer center className="max-w-[680px]">
      <Box
        sx={{
          width: '100%',
          borderRadius: '28px',
          border: '1px solid #d9d9d2',
          backgroundColor: '#ffffff',
          px: { xs: 3, sm: 5 },
          py: { xs: 5, sm: 6 },
          textAlign: 'center',
          boxShadow: '0 18px 36px rgba(7,82,159,0.08)',
        }}
      >
        <CircularProgress sx={{ color: '#07529f', mb: 3 }} />
        <Typography
          component="h1"
          sx={{
            color: '#07529f',
            fontSize: { xs: 30, sm: 42 },
            fontWeight: 900,
            lineHeight: 1.16,
            letterSpacing: 0,
            mb: 2,
          }}
        >
          马上为您进入聊天室
        </Typography>
        <Typography
          sx={{
            color: '#30302f',
            fontSize: { xs: 17, sm: 20 },
            fontWeight: 700,
            lineHeight: 1.45,
            letterSpacing: 0,
            mb: roomId ? 0 : 3,
          }}
        >
          正在为您准备咨询环境，请稍候
        </Typography>

        {!roomId && (
          <Box className="flex justify-center">
            <AppButton look="dark" onClick={() => navigate('/')} sx={{ minHeight: 56 }}>
              返回首页
            </AppButton>
          </Box>
        )}
      </Box>
    </PageContainer>
  );
}
