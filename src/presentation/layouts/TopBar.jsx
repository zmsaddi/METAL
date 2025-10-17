/**
 * TopBar Component
 * Top navigation bar with tabs, search, and user menu
 */

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Tabs,
  Tab,
  Box,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
  Badge,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  ShoppingCart as ShoppingCartIcon,
  People as PeopleIcon,
  LocalShipping as LocalShippingIcon,
  Inventory as InventoryIcon,
  MoneyOff as MoneyOffIcon,
  Payment as PaymentIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
} from '@mui/icons-material';

/**
 * Navigation tabs configuration
 */
const navigationTabs = [
  {
    label: 'لوحة التحكم',
    icon: DashboardIcon,
    path: '/dashboard',
    shortcut: 'Ctrl+1',
  },
  {
    label: 'المبيعات',
    icon: ShoppingCartIcon,
    path: '/sales',
    shortcut: 'Ctrl+2',
    badge: 0, // Can show pending invoices count
  },
  {
    label: 'الزبائن',
    icon: PeopleIcon,
    path: '/customers',
    shortcut: 'Ctrl+3',
  },
  {
    label: 'الموردين',
    icon: LocalShippingIcon,
    path: '/suppliers',
    shortcut: 'Ctrl+4',
  },
  {
    label: 'المخزون',
    icon: InventoryIcon,
    path: '/inventory',
    shortcut: 'Ctrl+5',
    badge: 0, // Can show low stock alerts
  },
  {
    label: 'المصروفات',
    icon: MoneyOffIcon,
    path: '/expenses',
    shortcut: 'Ctrl+6',
  },
  {
    label: 'الدفعات',
    icon: PaymentIcon,
    path: '/payments',
    shortcut: 'Ctrl+7',
  },
  {
    label: 'التقارير',
    icon: AssessmentIcon,
    path: '/reports',
    shortcut: 'Ctrl+8',
  },
  {
    label: 'الإعدادات',
    icon: SettingsIcon,
    path: '/settings',
    shortcut: 'Ctrl+9',
  },
];

/**
 * TopBar Component
 */
const TopBar = ({ onMenuClick, onUserMenuClick, notificationCount = 0 }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  // Get current tab index from path
  const getCurrentTabIndex = () => {
    const index = navigationTabs.findIndex(tab => tab.path === location.pathname);
    return index !== -1 ? index : 0;
  };

  const [activeTab, setActiveTab] = useState(getCurrentTabIndex());

  // Update active tab when location changes
  useEffect(() => {
    setActiveTab(getCurrentTabIndex());
  }, [location.pathname]);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    navigate(navigationTabs[newValue].path);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = event => {
      // Check if Ctrl is pressed (or Cmd on Mac)
      if (event.ctrlKey || event.metaKey) {
        const key = parseInt(event.key);
        // Ctrl+1 through Ctrl+9
        if (key >= 1 && key <= 9) {
          event.preventDefault();
          const tabIndex = key - 1;
          if (tabIndex < navigationTabs.length) {
            setActiveTab(tabIndex);
            navigate(navigationTabs[tabIndex].path);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [navigate]);

  return (
    <AppBar
      position="sticky"
      elevation={1}
      sx={{
        backgroundColor: 'background.paper',
        color: 'text.primary',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Toolbar
        sx={{
          minHeight: { xs: 56, sm: 64 },
          px: { xs: 1, sm: 2, md: 3 },
        }}
      >
        {/* Mobile Menu Button */}
        {isMobile && (
          <IconButton
            edge="start"
            color="inherit"
            aria-label="فتح القائمة"
            onClick={onMenuClick}
            sx={{ mr: 1 }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Logo and Title */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            mr: { xs: 1, sm: 2, md: 3 },
          }}
        >
          <Typography
            variant="h6"
            component="div"
            sx={{
              fontWeight: 700,
              background: theme.palette.mode === 'light'
                ? 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)'
                : 'linear-gradient(135deg, #42a5f5 0%, #1976d2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: { xs: '1rem', sm: '1.25rem' },
              whiteSpace: 'nowrap',
            }}
          >
            {isMobile ? 'الصفائح' : 'إدارة الصفائح المعدنية'}
          </Typography>
        </Box>

        {/* Navigation Tabs - Hidden on Mobile */}
        {!isMobile && (
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant={isTablet ? 'scrollable' : 'standard'}
            scrollButtons={isTablet ? 'auto' : false}
            sx={{
              flex: 1,
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
              '& .MuiTab-root': {
                minHeight: 64,
                minWidth: isTablet ? 100 : 120,
                px: isTablet ? 1 : 2,
                fontWeight: 600,
                fontSize: { md: '0.875rem', lg: '0.9375rem' },
                '&.Mui-selected': {
                  color: 'primary.main',
                },
              },
            }}
          >
            {navigationTabs.map((tab, index) => {
              const Icon = tab.icon;
              return (
                <Tab
                  key={tab.path}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      {tab.badge !== undefined && tab.badge > 0 ? (
                        <Badge badgeContent={tab.badge} color="error">
                          <Icon fontSize="small" />
                        </Badge>
                      ) : (
                        <Icon fontSize="small" />
                      )}
                      <span>{tab.label}</span>
                    </Box>
                  }
                  id={`nav-tab-${index}`}
                  aria-label={`${tab.label} - ${tab.shortcut}`}
                  title={tab.shortcut}
                />
              );
            })}
          </Tabs>
        )}

        {/* Right Side Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
          {/* Notifications */}
          <IconButton
            color="inherit"
            aria-label="الإشعارات"
            sx={{
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Badge badgeContent={notificationCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          {/* User Menu */}
          <IconButton
            color="inherit"
            aria-label="قائمة المستخدم"
            onClick={onUserMenuClick}
            sx={{
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <AccountCircleIcon sx={{ fontSize: 28 }} />
          </IconButton>
        </Box>
      </Toolbar>

      {/* Mobile Tabs - Scrollable */}
      {isMobile && (
        <Box
          sx={{
            borderTop: 1,
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 48,
              '& .MuiTabs-indicator': {
                height: 2,
              },
              '& .MuiTab-root': {
                minHeight: 48,
                minWidth: 80,
                px: 1,
                fontSize: '0.75rem',
                '&.Mui-selected': {
                  color: 'primary.main',
                },
              },
            }}
          >
            {navigationTabs.map((tab, index) => {
              const Icon = tab.icon;
              return (
                <Tab
                  key={tab.path}
                  label={
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 0.25,
                      }}
                    >
                      {tab.badge !== undefined && tab.badge > 0 ? (
                        <Badge badgeContent={tab.badge} color="error">
                          <Icon fontSize="small" />
                        </Badge>
                      ) : (
                        <Icon fontSize="small" />
                      )}
                      <span>{tab.label}</span>
                    </Box>
                  }
                  id={`mobile-nav-tab-${index}`}
                  aria-label={tab.label}
                />
              );
            })}
          </Tabs>
        </Box>
      )}
    </AppBar>
  );
};

export default TopBar;
export { navigationTabs };
