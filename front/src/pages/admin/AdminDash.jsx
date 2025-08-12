import * as React from 'react';
import {
  Box,
  Typography,
  Toolbar,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  CssBaseline,
  Snackbar,
  Alert,
} from '@mui/material';
import { createTheme, ThemeProvider, styled } from '@mui/material/styles';
import { Routes, Route } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import ConfigIcon from '@mui/icons-material/Settings';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppProvider } from '@toolpad/core/AppProvider';
import PropTypes from 'prop-types';
import DashboardContent from './DashboardContent';
import UserManagement from './UserManagement';
import BoatManagement from './BoatsSettings';
import PDFHistory from './PdfHist';

const authService = {
  signOut: async () => {
    localStorage.removeItem('token');
    try {
      const response = await fetch('http://localhost:5000/api/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Backend logout failed');
      }
    } catch (error) {
      console.warn('Backend logout failed, proceeding with client-side logout:', error);
    }
  },
};

const drawerWidthExpanded = 280;
const drawerWidthCollapsed = 72;

const LogoTypography = styled(Typography)(({ theme }) => ({
  fontWeight: 900,
  fontSize: '1.6rem',
  letterSpacing: '0.15em',
  userSelect: 'none',
  color: theme.palette.primary.main,
  fontFamily: "'Montserrat', 'Roboto', sans-serif",
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}));

const NAVIGATION = [
  {
    segment: '/admin/dashboard',
    title: 'Tableau de bord',
    icon: <DashboardIcon />,
  },
  {
    segment: '/admin/users',
    title: 'Utilisateurs',
    icon: <PeopleIcon />,
  },
  {
    segment: '/admin/config',
    title: 'Types de bateaux',
    icon: <ConfigIcon />,
  },
  {
    segment: '/admin/pdfs',
    title: 'Historique des Tests',
    icon: <DocumentScannerIcon />,
  },

];

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    text: {
      primary: '#212121',
      secondary: '#555555',
    },
  },
  typography: {
    fontFamily: '"Montserrat", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 700,
      letterSpacing: '0.1em',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          margin: '6px 12px',
          '&.Mui-selected': {
            backgroundColor: '#e3f2fd',
            color: '#1976d2',
            '& .MuiListItemIcon-root': {
              color: '#1976d2',
            },
          },
          '&:hover': {
            backgroundColor: '#f5f5f5',
          },
        },
      },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
});

function CustomToolbar({ authentication }) {
  const navigate = useNavigate();
  const [error, setError] = React.useState(null);

  const handleLogout = async () => {
    try {
      const signOutFn = authentication?.signOut || authService.signOut;
      await signOutFn();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      setError('Failed to sign out. Please try again.');
    }
  };

  return (
    <>
      <Toolbar
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          display: 'flex',
          justifyContent: 'space-between',
          px: { xs: 1, sm: 3 },
          minHeight: 64,
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        <LogoTypography variant="h6" noWrap component="div" title="Zodiac Dashboard">
          Zodiac
        </LogoTypography>
        <Tooltip title="Sign out">
          <IconButton
            color="inherit"
            onClick={handleLogout}
            aria-label="sign out"
            size="large"
          >
            <LogoutIcon fontSize="inherit" />
          </IconButton>
        </Tooltip>
      </Toolbar>
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}

CustomToolbar.propTypes = {
  authentication: PropTypes.shape({
    signOut: PropTypes.func,
  }),
};

const DashboardLayoutAccount = ({ session, authentication = authService }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = React.useState(false);

  const handleDrawerToggle = () => setMobileOpen((prev) => !prev);
  const handleDrawerCollapseToggle = () => setDrawerCollapsed((prev) => !prev);

  const router = {
    pathname: location.pathname,
    goto: (path) => navigate(path),
  };

  const drawer = (
    <Box
      sx={{
        height: '100%',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Toolbar
        sx={{
          px: 3,
          mb: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: drawerCollapsed ? 'center' : 'space-between',
          color: 'primary.main',
          minHeight: 64,
        }}
      >
        {!drawerCollapsed && (
          <Typography variant="h6" fontWeight="bold" noWrap>
            Zodiac Menu
          </Typography>
        )}
        <IconButton
          onClick={handleDrawerCollapseToggle}
          size="small"
          aria-label={drawerCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          sx={{ color: 'primary.main' }}
        >
          {drawerCollapsed ? <MenuIcon /> : <MenuIcon sx={{ transform: 'rotate(180deg)' }} />}
        </IconButton>
      </Toolbar>
      <Divider />
      <List sx={{ flexGrow: 1 }}>
        {NAVIGATION.map(({ segment, title, icon }) => (
          <ListItemButton
            key={segment}
            selected={location.pathname === segment}
            onClick={() => {
              navigate(segment);
              setMobileOpen(false);
            }}
            sx={{
              px: drawerCollapsed ? 1.5 : 3,
              py: 1.5,
              justifyContent: drawerCollapsed ? 'center' : 'flex-start',
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: drawerCollapsed ? 0 : 2,
                justifyContent: 'center',
                color: location.pathname === segment ? 'primary.main' : 'inherit',
              }}
            >
              {icon}
            </ListItemIcon>
            {!drawerCollapsed && (
              <ListItemText
                primary={title}
                primaryTypographyProps={{
                  fontWeight: location.pathname === segment ? 600 : 400,
                  fontSize: '1rem',
                }}
              />
            )}
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <AppProvider
      session={session}
      authentication={authentication}
      navigation={NAVIGATION}
      router={router}
      theme={lightTheme}
    >
      <ThemeProvider theme={lightTheme}>
        <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>
          <CssBaseline />
          <Drawer
            variant="permanent"
            sx={{
              width: drawerCollapsed ? drawerWidthCollapsed : drawerWidthExpanded,
              flexShrink: 0,
              [`& .MuiDrawer-paper`]: {
                width: drawerCollapsed ? drawerWidthCollapsed : drawerWidthExpanded,
                boxSizing: 'border-box',
                bgcolor: 'background.paper',
                borderRight: '1px solid #ddd',
              },
              display: { xs: 'none', sm: 'block' },
            }}
          >
            {drawer}
          </Drawer>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', sm: 'none' },
              [`& .MuiDrawer-paper`]: {
                width: drawerWidthExpanded,
                boxSizing: 'border-box',
                bgcolor: 'background.paper',
              },
            }}
          >
            {drawer}
          </Drawer>
          <Box
            component="main"
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              height: '100vh',
              overflow: 'auto',
            }}
          >
            <CustomToolbar authentication={authentication} />
            <Routes>
              <Route path="dashboard" element={<DashboardContent />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="config" element={<BoatManagement />} />
              <Route path="pdfs" element={<PDFHistory />} />
              <Route index element={<DashboardContent />} />
            </Routes>
          </Box>
        </Box>
      </ThemeProvider>
    </AppProvider>
  );
};

DashboardLayoutAccount.propTypes = {
  session: PropTypes.object,
  authentication: PropTypes.shape({
    signOut: PropTypes.func,
  }),
};

export default DashboardLayoutAccount;