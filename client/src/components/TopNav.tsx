import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import {
  Badge,
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HomeIcon from '@mui/icons-material/Home';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { getSystemNotifications } from '../api/client';

export default function TopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const menuOpen = Boolean(anchorEl);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    let active = true;
    const loadUnreadCount = async () => {
      try {
        const res = await getSystemNotifications();
        if (active && res.code === 0 && res.data) {
          setUnreadCount(res.data.unreadCount);
        }
      } catch {
        /* 通知角标不阻断主导航。 */
      }
    };

    loadUnreadCount();
    const timer = window.setInterval(loadUnreadCount, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [isAuthenticated, location.pathname]);

  const openMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = () => {
    setAnchorEl(null);
  };

  const goLogin = () => {
    closeMenu();
    navigate('/login', { state: { from: location } });
  };

  const goHome = () => {
    closeMenu();
    navigate('/');
  };

  const goProfile = () => {
    closeMenu();
    navigate('/profile');
  };

  const goNotifications = () => {
    closeMenu();
    navigate('/notifications');
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        height: { xs: 56, sm: 78, md: 92 },
        backgroundColor: '#f7f8f5',
        borderBottom: '1px solid #deded8',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 960,
          height: '100%',
          mx: 'auto',
          px: { xs: '14px', sm: '32px', md: '42px' },
          display: 'grid',
          gridTemplateColumns: { xs: '44px 1fr 44px', sm: '50px 1fr 50px' },
          alignItems: 'center',
        }}
      >
        <IconButton
          aria-label="返回主页"
          onClick={goHome}
          sx={{
            gridColumn: 1,
            color: '#000000',
            width: { xs: 40, sm: 46 },
            height: { xs: 40, sm: 46 },
            borderRadius: '10px',
            justifySelf: 'start',
          }}
        >
          <HomeIcon sx={{ fontSize: { xs: 28, sm: 32 } }} />
        </IconButton>

        <IconButton
          aria-label="打开菜单"
          aria-controls={menuOpen ? 'top-nav-menu' : undefined}
          aria-haspopup="menu"
          aria-expanded={menuOpen ? 'true' : undefined}
          onClick={openMenu}
          sx={{
            gridColumn: 3,
            color: '#000000',
            width: { xs: 40, sm: 46 },
            height: { xs: 40, sm: 46 },
            borderRadius: '10px',
            justifySelf: 'end',
          }}
        >
          <MenuIcon sx={{ fontSize: { xs: 30, sm: 36 } }} />
        </IconButton>

        <Menu
          id="top-nav-menu"
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={closeMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{
            sx: {
              mt: 1,
              minWidth: 168,
              borderRadius: '14px',
              border: '1px solid #deded8',
              boxShadow: '0 18px 34px rgba(0,0,0,0.12)',
              '& .MuiMenuItem-root': {
                minHeight: 48,
                fontSize: 16,
                fontWeight: 700,
              },
            },
          }}
        >
          {isAuthenticated ? (
            [
              <MenuItem key="profile" onClick={goProfile}>
                <ListItemIcon>
                  <AccountCircleIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>个人中心</ListItemText>
              </MenuItem>,
              <MenuItem key="notifications" onClick={goNotifications}>
                <ListItemIcon>
                  <Badge badgeContent={unreadCount} color="error" max={99}>
                    <NotificationsIcon fontSize="small" />
                  </Badge>
                </ListItemIcon>
                <ListItemText>系统通知</ListItemText>
              </MenuItem>,
              <MenuItem key="logout" onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>退出登录</ListItemText>
              </MenuItem>,
            ]
          ) : (
            <MenuItem onClick={goLogin}>
              <ListItemIcon>
                <LoginIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>登录</ListItemText>
            </MenuItem>
          )}
        </Menu>
      </Box>
    </Box>
  );
}
