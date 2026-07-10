import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import PageContainer from '../components/PageContainer';
import RegionInput from '../components/RegionInput';
import ChinaLawyerMap from '../components/ChinaLawyerMap';
import { notify } from '../api/client';

export default function HomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSearch = async (region: string) => {
    setLoading(true);
    try {
      const res = await notify(region);
      if (res.code === 0) {
        const { roomId, region: r } = res.data;
        navigate(
          `/notify?roomId=${encodeURIComponent(roomId)}` +
            `&region=${encodeURIComponent(r)}`
        );
      } else {
        alert(res.message || '通知失败');
      }
    } catch {
      alert('网络异常，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer center className="max-w-[920px]">
      <Box className="w-full flex flex-col items-center text-center">
        <Box
          aria-hidden
          component="img"
          src="/baishitong-logo.png"
          alt=""
          sx={{
            width: { xs: 230, sm: 300, md: 350 },
            height: 'auto',
            maxHeight: { xs: 64, sm: 76, md: 88 },
            objectFit: 'contain',
            mb: { xs: 2, sm: 2.75 },
            filter: 'drop-shadow(22px 18px 18px rgba(0,0,0,0.08))',
          }}
        />

        <Typography
          component="h1"
          sx={{
            color: '#07529f',
            fontSize: { xs: 28, sm: 32, md: 50 },
            fontWeight: 900,
            lineHeight: { xs: 1.16, sm: 1.18 },
            letterSpacing: 0,
            mb: { xs: 2, sm: 2.75 },
            width: '100%',
          }}
        >
          <Box component="span" sx={{ display: 'block', whiteSpace: 'normal' }}>
            hi，我是
            <Box component="span" sx={{ color: '#ffd600' }}>
              百小通
            </Box>
          </Box>
          <Box
            component="span"
            sx={{ display: 'block', whiteSpace: 'nowrap' }}
          >
            您专业的律师
            <Box
              component="span"
              sx={{ color: '#ffd600', display: 'inline' }}
            >
              匹配平台
            </Box>
          </Box>
        </Typography>

        <ChinaLawyerMap />

        <Box className="w-full max-w-[540px]">
          <RegionInput onSearch={handleSearch} loading={loading} />
        </Box>
      </Box>
    </PageContainer>
  );
}
