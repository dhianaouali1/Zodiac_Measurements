import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  CssBaseline,
  Collapse,
  Badge,
  Tooltip,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Menu as MenuIcon,
  Settings as ConfigIcon,
  DocumentScanner as DocumentScannerIcon,
  ExpandLess,
  ExpandMore,
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material';
import { AppProvider } from '@toolpad/core/AppProvider';
import PropTypes from 'prop-types';

import DashboardContent from './DashboardContent';
import UserManagement from './UserManagement';
import BoatManagement from './BoatsSettings';
import PDFHistory from './PdfHist';
import SimpleAppBar from '../layouts/AppBar';

const DRAWER_WIDTH_EXPANDED = 280;
const DRAWER_WIDTH_COLLAPSED = 72;
const DRAWER_TRANSITION_DURATION = 225;

const authService = {
  signOut: async () => {
    const token = localStorage.getItem('token');
    
    try {
      localStorage.removeItem('token');

      if (token) {
        const response = await fetch('http://localhost:5000/api/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok && response.status !== 401) {
          console.warn('Backend logout failed, but client logout successful');
        }
      }
    } catch (error) {
      console.warn('Network error during logout, client logout completed:', error.message);
    }
  },
};

const NAVIGATION_GROUPS = [
  {
    title: 'Principal',
    items: [
      {
        segment: '/admin/dashboard',
        title: 'Tableau de bord',
        icon: <DashboardIcon />,
        description: 'Vue d\'ensemble des activités',
      },
    ],
  },
  {
    title: 'Gestion',
    items: [
      {
        segment: '/admin/users',
        title: 'Utilisateurs',
        icon: <PeopleIcon />,
        description: 'Gestion des comptes utilisateurs',
        badge: 'new',
      },
      {
        segment: '/admin/config',
        title: 'Types de bateaux',
        icon: <ConfigIcon />,
        description: 'Configuration des modèles',
      },
    ],
  },
  {
    title: 'Historique',
    items: [
      {
        segment: '/admin/pdfs',
        title: 'Historique des Tests',
        icon: <DocumentScannerIcon />,
        description: 'Consulter les rapports générés',
      },
    ],
  },
];

const NAVIGATION = NAVIGATION_GROUPS.flatMap(group => group.items);

const createCustomTheme = () => createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    text: {
      primary: '#212121',
      secondary: '#666666',
    },
    divider: 'rgba(0, 0, 0, 0.08)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.43,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          transition: 'width 225ms cubic-bezier(0.4, 0, 0.6, 1) 0ms',
          overflowX: 'hidden',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '4px 8px',
          transition: 'background-color 0.2s ease',
          '&.Mui-selected': {
            backgroundColor: 'rgba(25, 118, 210, 0.08)',
            color: '#1976d2',
            fontWeight: 600,
            '&::before': {
              content: '""',
              position: 'absolute',
              left: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 4,
              height: '60%',
              backgroundColor: '#1976d2',
              borderRadius: '0 2px 2px 0',
            },
            '& .MuiListItemIcon-root': {
              color: '#1976d2',
            },
          },
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 40,
          color: '#666666',
        },
      },
    },
  },
});

const useDrawerState = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({});

  const handleMobileToggle = useCallback(() => {
    setMobileOpen(prev => !prev);
  }, []);

  const handleCollapseToggle = useCallback(() => {
    if (!isMobile) {
      setCollapsed(prev => !prev);
    }
  }, [isMobile]);

  const handleGroupToggle = useCallback((groupTitle) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupTitle]: !prev[groupTitle],
    }));
  }, []);

  return {
    isMobile,
    mobileOpen,
    collapsed,
    expandedGroups,
    handleMobileToggle,
    handleCollapseToggle,
    handleGroupToggle,
  };
};

const NavigationItem = ({ item, isSelected, onClick, collapsed }) => {
  const content = (
    <ListItemButton
      selected={isSelected}
      onClick={onClick}
      sx={{
        px: collapsed ? 1.5 : 2,
        py: 1.2,
        justifyContent: collapsed ? 'center' : 'flex-start',
        position: 'relative',
        minHeight: 48,
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: collapsed ? 0 : 40,
          mr: collapsed ? 0 : 1.5,
          justifyContent: 'center',
        }}
      >
        {item.badge ? (
          <Badge
            badgeContent={item.badge}
            color="secondary"
            variant="dot"
            sx={{
              '& .MuiBadge-badge': {
                right: -2,
                top: 2,
              },
            }}
          >
            {item.icon}
          </Badge>
        ) : (
          item.icon
        )}
      </ListItemIcon>
      {!collapsed && (
        <ListItemText
          primary={item.title}
          secondary={item.description}
          primaryTypographyProps={{
            fontWeight: isSelected ? 600 : 500,
            fontSize: '0.95rem',
          }}
          secondaryTypographyProps={{
            fontSize: '0.75rem',
            sx: { mt: 0.25 },
          }}
        />
      )}
    </ListItemButton>
  );

  return collapsed ? (
    <Tooltip title={item.title} placement="right" arrow>
      {content}
    </Tooltip>
  ) : (
    content
  );
};

const NavigationGroup = ({ group, currentPath, navigate, collapsed, expanded, onToggle }) => {
  if (collapsed) {
    return (
      <>
        {group.items.map((item) => (
          <NavigationItem
            key={item.segment}
            item={item}
            isSelected={currentPath === item.segment}
            onClick={() => navigate(item.segment)}
            collapsed={collapsed}
          />
        ))}
        <Divider sx={{ my: 1, mx: 2 }} />
      </>
    );
  }

  return (
    <Box sx={{ mb: 1 }}>
      <ListItemButton
        onClick={() => onToggle(group.title)}
        sx={{
          px: 2,
          py: 1,
          mx: 1,
          borderRadius: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.02)',
        }}
      >
        <ListItemText
          primary={group.title}
          primaryTypographyProps={{
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'text.secondary',
          }}
        />
        {expanded ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <List disablePadding>
          {group.items.map((item) => (
            <NavigationItem
              key={item.segment}
              item={item}
              isSelected={currentPath === item.segment}
              onClick={() => navigate(item.segment)}
              collapsed={false}
            />
          ))}
        </List>
      </Collapse>
    </Box>
  );
};

const DashboardLayoutAccount = ({ session, authentication = authService }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useMemo(() => createCustomTheme(), []);
  
  const {
    isMobile,
    mobileOpen,
    collapsed,
    expandedGroups,
    handleMobileToggle,
    handleCollapseToggle,
    handleGroupToggle,
  } = useDrawerState();

  const router = useMemo(() => ({
    pathname: location.pathname,
    goto: (path) => navigate(path),
  }), [location.pathname, navigate]);

  const drawerWidth = collapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH_EXPANDED;

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          px: collapsed ? 1 : 3,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          height: 64, 
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0, 
        }}
      >
        {!collapsed && (
          <Box>
            <Typography variant="h6" fontWeight="bold" color="primary.main">
              Zodiac Admin
            </Typography>
          </Box>
        )}
        <IconButton
          onClick={handleCollapseToggle}
          size="small"
          sx={{
            color: 'text.secondary',
            transition: 'transform 0.2s',
            transform: collapsed ? 'rotate(180deg)' : 'none',
          }}
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </IconButton>
      </Box>

      <Box sx={{ flexGrow: 1, py: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <List disablePadding>
          {NAVIGATION_GROUPS.map((group) => (
            <NavigationGroup
              key={group.title}
              group={group}
              currentPath={location.pathname}
              navigate={navigate}
              collapsed={collapsed}
              expanded={expandedGroups[group.title] ?? true}
              onToggle={handleGroupToggle}
            />
          ))}
        </List>
      </Box>
    </Box>
  );

  return (
    <AppProvider
      session={session}
      authentication={authentication}
      navigation={NAVIGATION}
      router={router}
      theme={theme}
    >
      <ThemeProvider theme={theme}>
        <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>
          <CssBaseline />

          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              width: drawerWidth,
              flexShrink: 0,
              [`& .MuiDrawer-paper`]: {
                width: drawerWidth,
                boxSizing: 'border-box',
                borderRight: '1px solid',
                borderColor: 'divider',
                transition: `width ${DRAWER_TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.6, 1) 0ms`,
              },
            }}
          >
            {drawerContent}
          </Drawer>

          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleMobileToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              [`& .MuiDrawer-paper`]: {
                width: DRAWER_WIDTH_EXPANDED,
                boxSizing: 'border-box',
              },
            }}
          >
            {drawerContent}
          </Drawer>

          <Box
            component="main"
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              height: '100vh',
              overflow: 'hidden',
              transition: theme.transitions.create(['margin'], {
                easing: theme.transitions.easing.sharp,
                duration: DRAWER_TRANSITION_DURATION,
              }),
            }}
          >
            <SimpleAppBar onMenuClick={handleMobileToggle} />
            
            <Box
              sx={{
                flexGrow: 1,
                overflow: 'auto',
                p: { xs: 2, sm: 3 },
                bgcolor: 'background.default',
              }}
            >
              <Routes>
                <Route path="dashboard" element={<DashboardContent />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="config" element={<BoatManagement />} />
                <Route path="pdfs" element={<PDFHistory />} />
                <Route index element={<DashboardContent />} />
              </Routes>
            </Box>
          </Box>
        </Box>
      </ThemeProvider>
    </AppProvider>
  );
};

DashboardLayoutAccount.propTypes = {
  session: PropTypes.object,
  authentication: PropTypes.shape({
    signOut: PropTypes.func.isRequired,
  }),
};

export default DashboardLayoutAccount;