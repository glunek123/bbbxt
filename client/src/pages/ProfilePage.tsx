import { Box, Typography } from '@mui/material';
import PageContainer from '../components/PageContainer';
import AppButton from '../components/AppButton';
import { useAuth } from '../auth/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();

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
          textAlign: 'left',
        }}
      >
        <Typography
          component="h1"
          sx={{
            color: '#000000',
            fontSize: { xs: 36, sm: 48 },
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: 0,
            mb: 4,
          }}
        >
          个人中心
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            color: '#30302f',
            fontSize: { xs: 18, sm: 20 },
            lineHeight: 1.5,
            mb: 4,
          }}
        >
          <Box>
            <Typography component="span" sx={{ color: '#777872', mr: 2 }}>
              昵称
            </Typography>
            {user?.displayName || '未命名用户'}
          </Box>
          <Box>
            <Typography component="span" sx={{ color: '#777872', mr: 2 }}>
              账号
            </Typography>
            {user?.username || '-'}
          </Box>
          <Box>
            <Typography component="span" sx={{ color: '#777872', mr: 2 }}>
              身份
            </Typography>
            {user?.role === 'lawyer' ? '律师' : '普通用户'}
          </Box>
          <Box>
            <Typography component="span" sx={{ color: '#777872', mr: 2 }}>
              服务
            </Typography>
            律师智能匹配
          </Box>
        </Box>

        <AppButton look="dark" onClick={() => window.history.back()}>
          返回
        </AppButton>
      </Box>
    </PageContainer>
  );
}
