import type { ReactNode } from 'react';
import { Button } from '@mui/material';
import type { ButtonProps, SxProps, Theme } from '@mui/material';
import NorthEastIcon from '@mui/icons-material/NorthEast';

type AppButtonLook = 'dark' | 'raised' | 'plain';

interface AppButtonProps extends Omit<ButtonProps, 'variant' | 'color'> {
  look?: AppButtonLook;
  withArrow?: boolean;
  children: ReactNode;
}

const baseSx: SxProps<Theme> = {
  borderRadius: '14px',
  minHeight: 48,
  px: 3,
  fontSize: 20,
  fontWeight: 700,
  letterSpacing: 0,
  textTransform: 'none',
  whiteSpace: 'nowrap',
};

const lookSx: Record<AppButtonLook, SxProps<Theme>> = {
  dark: {
    color: '#ffffff',
    backgroundColor: '#3d3d3c',
    boxShadow: 'none',
    '&:hover': {
      backgroundColor: '#262625',
      boxShadow: 'none',
    },
    '&.Mui-disabled': {
      color: '#ffffff',
      backgroundColor: '#8c8c88',
    },
  },
  raised: {
    color: '#ff724d',
    backgroundColor: '#f6f7f3',
    border: '2px solid rgba(255,255,255,0.9)',
    boxShadow:
      'inset 0 0 0 3px rgba(255,255,255,0.72), inset 0 -10px 14px rgba(0,0,0,0.12), 0 5px 0 #d2d3cd, 0 9px 16px rgba(0,0,0,0.16)',
    '&:hover': {
      backgroundColor: '#ffffff',
      boxShadow:
        'inset 0 0 0 3px rgba(255,255,255,0.78), inset 0 -10px 14px rgba(0,0,0,0.1), 0 5px 0 #c9cac4, 0 10px 18px rgba(0,0,0,0.18)',
    },
    '&.Mui-disabled': {
      color: '#f3a690',
      backgroundColor: '#f1f2ee',
    },
  },
  plain: {
    color: '#111111',
    backgroundColor: 'transparent',
    boxShadow: 'none',
    '&:hover': {
      backgroundColor: 'rgba(0,0,0,0.04)',
      boxShadow: 'none',
    },
  },
};

export default function AppButton({
  look = 'raised',
  withArrow = false,
  children,
  endIcon,
  sx,
  ...props
}: AppButtonProps) {
  const sxList = Array.isArray(sx) ? sx : sx ? [sx] : [];

  return (
    <Button
      variant="contained"
      disableElevation
      endIcon={withArrow ? endIcon || <NorthEastIcon /> : endIcon}
      sx={[baseSx, lookSx[look], ...sxList] as SxProps<Theme>}
      {...props}
    >
      {children}
    </Button>
  );
}
