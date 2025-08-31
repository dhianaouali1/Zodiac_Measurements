import React from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  useTheme,
  alpha,
  Tooltip,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import logo from '../../assets/logo.png';

const SimpleAppBar = ({ onMenuClick, showMenuButton = false }) => {
  const navigate = useNavigate();
  const theme = useTheme();

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch('http://localhost:5000/api/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.warn('Erreur lors de la déconnexion serveur:', error);
    } finally {

      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');

      navigate('/Auth');
    }
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        borderBottom: `1px solid ${theme.palette.divider}`,
        height: 64,
        zIndex: theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar
        sx={{
          minHeight: '64px !important',
          height: 64,
          px: { xs: 2, sm: 3 },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {(showMenuButton || onMenuClick) && (
            <IconButton
              color="inherit"
              aria-label="ouvrir le menu"
              onClick={onMenuClick}
              edge="start"
              sx={{
                display: { md: 'none' },
                mr: 1,
                color: theme.palette.text.secondary,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.04),
                  color: theme.palette.primary.main,
                },
              }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="img"
              src={logo}
              alt="Logo Zodiac"
              sx={{
                height: 40,
                width: 'auto',
                mr: 2,
              }}
            />
          </Box>
        </Box>

        <Tooltip title="Se déconnecter">
          <IconButton
            onClick={handleLogout}
            sx={{
              color: theme.palette.text.secondary,
              padding: 1,
              borderRadius: 1,
              transition: theme.transitions.create(['background-color', 'color'], {
                duration: theme.transitions.duration.short,
              }),
              '&:hover': {
                backgroundColor: alpha(theme.palette.error.main, 0.04),
                color: theme.palette.error.main,
              },
            }}
          >
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
};

SimpleAppBar.propTypes = {
  onMenuClick: PropTypes.func,
  showMenuButton: PropTypes.bool,
};

export default SimpleAppBar;
