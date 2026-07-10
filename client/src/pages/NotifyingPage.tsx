import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import PageContainer from '../components/PageContainer';
import AppButton from '../components/AppButton';
import { getRoomStatus } from '../api/client';

export default function NotifyingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const roomId = params.get('roomId') || '';
  const region = params.get('region') || '';
  const [lawyerCount, setLawyerCount] = useState(0);

  useEffect(() => {
    if (!roomId) return undefined;

    let active = true;

    const loadRoomStatus = async () => {
      try {
        const res = await getRoomStatus(roomId);
        if (!active) return;
        if (res.code === 0 && res.data) {
          setLawyerCount(res.data.lawyerCount);
        }
      } catch {
        /* 等待页状态轮询失败不阻断支付流程。 */
      }
    };

    loadRoomStatus();
    const timer = window.setInterval(loadRoomStatus, 1200);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [roomId]);

  const goPayment = () => {
    navigate(
      `/payment?roomId=${encodeURIComponent(roomId)}&region=${encodeURIComponent(region)}`
    );
  };

  const goHome = () => {
    navigate('/');
  };

  return (
    <PageContainer center className="max-w-[760px]">
      <Box
        sx={{
          width: '100%',
          borderRadius: '28px',
          border: '1px solid #d9d9d2',
          backgroundColor: '#ffffff',
          px: { xs: 4, sm: 5 },
          py: { xs: 5, sm: 6 },
          textAlign: 'center',
        }}
      >
        <CircularProgress sx={{ color: '#07529f', mb: 3 }} />
        <Typography
          component="h1"
          sx={{
            color: '#000000',
            fontSize: { xs: 34, sm: 44 },
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: 0,
            mb: 2,
          }}
        >
          正在通知{region || '附近'}的律师
        </Typography>

        <Typography
          sx={{
            color: '#07529f',
            fontSize: { xs: 20, sm: 24 },
            fontWeight: 700,
            lineHeight: 1.35,
            letterSpacing: 0,
            mb: 4,
          }}
        >
          一元支付即可解锁聊天室
        </Typography>

        <Box
          sx={{
            borderRadius: '18px',
            backgroundColor: lawyerCount > 0 ? '#eef6ff' : '#f7f8f5',
            border:
              lawyerCount > 0
                ? '1px solid rgba(7,82,159,0.2)'
                : '1px solid #deded8',
            px: { xs: 2, sm: 3 },
            py: { xs: 1.8, sm: 2 },
            mb: 4,
          }}
        >
          <Typography
            sx={{
              color: lawyerCount > 0 ? '#07529f' : '#676861',
              fontSize: { xs: 20, sm: 24 },
              fontWeight: 900,
              lineHeight: 1.25,
              letterSpacing: 0,
            }}
          >
            已有 {lawyerCount} 位律师进入聊天室
          </Typography>
          <Typography
            sx={{
              color: '#676861',
              fontSize: { xs: 14, sm: 16 },
              fontWeight: 700,
              lineHeight: 1.45,
              letterSpacing: 0,
              mt: 0.8,
            }}
          >
            律师接入后，这里会实时更新
          </Typography>
        </Box>

        <Box className="flex flex-wrap gap-4 justify-center">
          <AppButton
            withArrow
            onClick={goPayment}
            disabled={!roomId}
            sx={{ minHeight: 64, color: '#07529f' }}
          >
            一元支付
          </AppButton>
          <AppButton look="dark" onClick={goHome} sx={{ minHeight: 64 }}>
            返回首页
          </AppButton>
        </Box>
      </Box>
    </PageContainer>
  );
}
