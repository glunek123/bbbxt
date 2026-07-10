import { useState } from 'react';
import { Box, TextField } from '@mui/material';
import AppButton from './AppButton';

interface Props {
  onSearch: (region: string) => void;
  loading?: boolean;
}

export default function RegionInput({ onSearch, loading = false }: Props) {
  const [value, setValue] = useState('');

  const submit = () => {
    const region = value.trim();
    if (region && !loading) onSearch(region);
  };

  return (
    <Box
      className="relative w-full"
      sx={{
        minHeight: { xs: 198, sm: 220, md: 238 },
        borderRadius: { xs: '24px', sm: '28px' },
        border: '2px solid #d7d8d0',
        backgroundColor: '#ffffff',
        boxShadow:
          'inset 0 0 0 1px rgba(255,255,255,0.95), inset 0 12px 26px rgba(7,82,159,0.035), 0 10px 0 rgba(213,214,208,0.52), 0 22px 34px rgba(0,0,0,0.08)',
        overflow: 'hidden',
      }}
    >
      <TextField
        fullWidth
        multiline
        minRows={3}
        maxRows={5}
        variant="standard"
        placeholder="输入您所寻找的律师所在地，立即为您匹配"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        disabled={loading}
        InputProps={{ disableUnderline: true }}
        sx={{
          '& .MuiInputBase-root': {
            minHeight: { xs: 138, sm: 154, md: 170 },
            alignItems: 'flex-start',
          },
          '& .MuiInputBase-input': {
            color: '#3a3a38',
            fontSize: { xs: 20, sm: 23, md: 26 },
            lineHeight: 1.42,
            letterSpacing: 0,
            padding: {
              xs: '24px 24px 76px 24px',
              sm: '26px 30px 78px 30px',
              md: '30px 34px 84px 34px',
            },
            '&::placeholder': {
              color: '#3a3a38',
              opacity: 0.3,
            },
          },
        }}
      />
      <AppButton
        onClick={submit}
        withArrow
        disabled={loading}
        sx={{
          position: 'absolute',
          right: { xs: 20, sm: 24, md: 28 },
          bottom: { xs: 20, sm: 22, md: 24 },
          minWidth: { xs: 132, sm: 160 },
          minHeight: { xs: 50, sm: 54, md: 58 },
          borderRadius: '14px',
          px: { xs: 2, sm: 2.5 },
          color: '#07529f',
          fontSize: { xs: 18, sm: 20 },
          zIndex: 1,
        }}
      >
        {loading ? '匹配中' : '开始匹配'}
      </AppButton>
    </Box>
  );
}
