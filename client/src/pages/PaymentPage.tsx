import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import PageContainer from '../components/PageContainer';
import AppButton from '../components/AppButton';
import { createPayment, getPayment } from '../api/client';
import type { PaymentStatus } from '../types';

export default function PaymentPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const roomId = params.get('roomId') || '';
  const region = params.get('region') || '';
  const shouldFail = params.get('fail') === '1';
  const [paymentId, setPaymentId] = useState('');
  const [status, setStatus] = useState<PaymentStatus | 'idle'>('idle');
  const [error, setError] = useState('');

  const amountText = useMemo(() => '¥1', []);

  useEffect(() => {
    if (!paymentId || status !== 'pending') return undefined;

    const timer = window.setInterval(async () => {
      const result = await getPayment(paymentId);

      if (result.code !== 0 || !result.data) {
        window.clearInterval(timer);
        setStatus('failed');
        setError('支付失败，请重新支付');
        return;
      }

      if (result.data.status === 'success') {
        window.clearInterval(timer);
        navigate(`/chat?roomId=${encodeURIComponent(roomId)}&role=user`, {
          replace: true,
        });
        return;
      }

      if (result.data.status === 'failed') {
        window.clearInterval(timer);
        setStatus('failed');
        setError('支付失败，请重新支付');
      }
    }, 700);

    return () => window.clearInterval(timer);
  }, [navigate, paymentId, roomId, status]);

  const startPayment = async () => {
    if (!roomId) {
      setStatus('failed');
      setError('房间信息缺失，请返回首页重新匹配');
      return;
    }

    setError('');
    setStatus('pending');

    const result = await createPayment(roomId, region, shouldFail);
    if (result.code !== 0 || !result.data) {
      setStatus('failed');
      setError('支付失败，请重新支付');
      return;
    }

    setPaymentId(result.data.paymentId);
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
        <Typography
          component="h1"
          sx={{
            color: '#07529f',
            fontSize: { xs: 36, sm: 48 },
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: 0,
            mb: 2,
          }}
        >
          一元支付
        </Typography>

        <Typography
          sx={{
            color: '#30302f',
            fontSize: { xs: 20, sm: 24 },
            lineHeight: 1.35,
            letterSpacing: 0,
            mb: 4,
          }}
        >
          支付成功后将自动进入聊天室
        </Typography>

        <Typography
          sx={{
            color: '#ffd200',
            fontSize: { xs: 54, sm: 72 },
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: 0,
            mb: 4,
          }}
        >
          {amountText}
        </Typography>

        {status === 'pending' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <CircularProgress size={34} sx={{ color: '#07529f' }} />
          </Box>
        )}

        {error && (
          <Typography
            role="alert"
            sx={{
              color: '#07529f',
              fontSize: { xs: 18, sm: 20 },
              fontWeight: 700,
              lineHeight: 1.4,
              letterSpacing: 0,
              mb: 3,
            }}
          >
            {error}
          </Typography>
        )}

        <Box className="flex flex-wrap gap-4 justify-center">
          <AppButton
            withArrow
            onClick={startPayment}
            disabled={status === 'pending'}
            sx={{ minHeight: 64, color: '#07529f' }}
          >
            {status === 'pending' ? '支付识别中' : '确认支付 ¥1'}
          </AppButton>
          <AppButton
            look="dark"
            onClick={() =>
              navigate(
                `/notify?roomId=${encodeURIComponent(roomId)}&region=${encodeURIComponent(
                  region
                )}`
              )
            }
            sx={{ minHeight: 64 }}
          >
            返回匹配页
          </AppButton>
        </Box>
      </Box>
    </PageContainer>
  );
}
