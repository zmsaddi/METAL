/**
 * MainLayout Component
 * Main application layout wrapper with TopBar and content area
 */

import { useState, Suspense } from 'react';
import { Box, Container, CircularProgress, useTheme } from '@mui/material';
import TopBar from './TopBar';
import MobileDrawer from './MobileDrawer';
import UserMenu from './UserMenu';
import Breadcrumbs from './Breadcrumbs';

/**
 * Loading Fallback Component
 */
const LoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh',
    }}
  >
    <CircularProgress size={48} />
  </Box>
);

/**
 * MainLayout Component
 */
const MainLayout = ({ children, showBreadcrumbs = true, maxWidth = 'xl' }) => {
  const theme = useTheme();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  // Notification count - can be connected to real notification system in future
  // For now, keeping it at 0 to not show misleading notifications
  const [notificationCount] = useState(0);

  // Handle mobile drawer
  const handleMobileDrawerToggle = () => {
    setMobileDrawerOpen(!mobileDrawerOpen);
  };

  const handleMobileDrawerClose = () => {
    setMobileDrawerOpen(false);
  };

  // Handle user menu
  const handleUserMenuOpen = event => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'background.default',
      }}
    >
      {/* Top Navigation Bar */}
      <TopBar
        onMenuClick={handleMobileDrawerToggle}
        onUserMenuClick={handleUserMenuOpen}
        notificationCount={notificationCount}
      />

      {/* Mobile Drawer */}
      <MobileDrawer open={mobileDrawerOpen} onClose={handleMobileDrawerClose} />

      {/* User Menu */}
      <UserMenu anchorEl={userMenuAnchor} onClose={handleUserMenuClose} />

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          pt: { xs: 2, sm: 3 },
          pb: { xs: 3, sm: 4 },
        }}
      >
        <Container maxWidth={maxWidth} sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Breadcrumbs */}
          {showBreadcrumbs && (
            <Box sx={{ mb: { xs: 2, sm: 3 } }}>
              <Breadcrumbs />
            </Box>
          )}

          {/* Page Content with Suspense */}
          <Suspense fallback={<LoadingFallback />}>
            <Box sx={{ flex: 1 }}>{children}</Box>
          </Suspense>
        </Container>
      </Box>

      {/* Footer (Optional) */}
      <Box
        component="footer"
        sx={{
          py: 2,
          px: 3,
          borderTop: 1,
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          textAlign: 'center',
          fontSize: '0.875rem',
          color: 'text.secondary',
        }}
      >
        © {new Date().getFullYear()} نظام إدارة الصفائح المعدنية - جميع الحقوق محفوظة
      </Box>
    </Box>
  );
};

export default MainLayout;
