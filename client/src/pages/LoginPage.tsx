import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Box, TextField, Typography } from '@mui/material';
import PageContainer from '../components/PageContainer';
import AppButton from '../components/AppButton';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuth();
  const [username, setUsername] = useState('demo');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = (
    location.state as
      | { from?: { pathname?: string; search?: string } }
      | null
      | undefined
  )?.from;
  const redirectTo = `${from?.pathname || '/'}${from?.search || ''}`;

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer center className="max-w-[720px]">
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          width: '100%',
          maxWidth: 560,
          borderRadius: '28px',
          border: '1px solid #deded8',
          backgroundColor: '#ffffff',
          px: { xs: 4, sm: 5 },
          py: { xs: 4, sm: 5 },
          textAlign: 'left',
        }}
      >
        <Typography
          component="h1"
          sx={{
            mb: 4,
            color: '#000000',
            fontSize: { xs: 42, sm: 56 },
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: 0,
          }}
        >
          用户登录
        </Typography>

        <TextField
          fullWidth
          label="账号"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          disabled={loading}
          sx={{ mb: 2.5 }}
        />
        <TextField
          fullWidth
          label="密码"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={loading}
          sx={{ mb: 2 }}
        />

        {error && (
          <Typography sx={{ color: '#c83f27', mb: 2, fontSize: 16 }}>
            {error}
          </Typography>
        )}

        <AppButton
          type="submit"
          look="dark"
          fullWidth
          disabled={loading}
          sx={{ mt: 1, minHeight: 58, fontSize: 24 }}
        >
          {loading ? '登录中' : '登录'}
        </AppButton>

        <Typography sx={{ mt: 2.5, color: '#6e6f6a', fontSize: 16 }}>
          演示账号：demo / 123456；律师账号：lawyer_zhang / 123456
        </Typography>
      </Box>
    </PageContainer>
  );
}
