/**
 * UserMenu Component
 * User profile menu with account options
 */

import { useState } from 'react';
import logger from '@services/logger';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@state/hooks/useStores';
import {
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import {
  Person as PersonIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Info as InfoIcon,
  Help as HelpIcon,
} from '@mui/icons-material';

/**
 * UserMenu Component
 */
const UserMenu = ({ anchorEl, onClose }) => {
  const navigate = useNavigate();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);

  // Get current user from auth store
  const currentUser = useAuthStore(state => state.currentUser);
  const logout = useAuthStore(state => state.logout);
  const userName = currentUser?.username || 'المستخدم';

  const handleProfile = () => {
    navigate('/settings');
    onClose();
  };

  const handleSettings = () => {
    navigate('/settings');
    onClose();
  };

  const handleLogoutClick = () => {
    setLogoutDialogOpen(true);
  };

  const handleLogoutConfirm = () => {
    // Logout from auth store
    logout();

    // Close dialogs
    setLogoutDialogOpen(false);
    onClose();

    // Navigate to login
    navigate('/login', { replace: true });
  };

  const handleLogoutCancel = () => {
    setLogoutDialogOpen(false);
    onClose();
  };

  const handleAboutClick = () => {
    setAboutDialogOpen(true);
  };

  const handleAboutClose = () => {
    setAboutDialogOpen(false);
    onClose();
  };

  const handleHelp = () => {
    // Open help documentation in new tab
    window.open('https://github.com/your-org/metal-sheets-docs', '_blank', 'noopener,noreferrer');
    logger.info('Help documentation opened');
    onClose();
  };

  return (
    <>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={onClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          elevation: 3,
          sx: {
            minWidth: 240,
            mt: 1.5,
            overflow: 'visible',
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
      >
        {/* User Info Header */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 40,
                height: 40,
                bgcolor: 'primary.main',
                fontSize: '1.25rem',
                fontWeight: 700,
              }}
            >
              {userName.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={600}>
                {userName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {currentUser.role || 'مدير النظام'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider />

        {/* Menu Items */}
        <MenuItem onClick={handleProfile} sx={{ py: 1.25, px: 2 }}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>الملف الشخصي</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleSettings} sx={{ py: 1.25, px: 2 }}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>الإعدادات</ListItemText>
        </MenuItem>

        <Divider />

        <MenuItem onClick={handleHelp} sx={{ py: 1.25, px: 2 }}>
          <ListItemIcon>
            <HelpIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>المساعدة</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleAboutClick} sx={{ py: 1.25, px: 2 }}>
          <ListItemIcon>
            <InfoIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>حول البرنامج</ListItemText>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={handleLogoutClick}
          sx={{
            py: 1.25,
            px: 2,
            color: 'error.main',
            '&:hover': {
              backgroundColor: 'error.light',
              color: 'error.contrastText',
              '& .MuiListItemIcon-root': {
                color: 'error.contrastText',
              },
            },
          }}
        >
          <ListItemIcon sx={{ color: 'error.main' }}>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>تسجيل الخروج</ListItemText>
        </MenuItem>
      </Menu>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={logoutDialogOpen}
        onClose={handleLogoutCancel}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>تأكيد تسجيل الخروج</DialogTitle>
        <DialogContent>
          <Typography>هل أنت متأكد من رغبتك في تسجيل الخروج من النظام؟</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleLogoutCancel} variant="outlined">
            إلغاء
          </Button>
          <Button onClick={handleLogoutConfirm} variant="contained" color="error" autoFocus>
            تسجيل الخروج
          </Button>
        </DialogActions>
      </Dialog>

      {/* About Dialog */}
      <Dialog
        open={aboutDialogOpen}
        onClose={handleAboutClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>حول البرنامج</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              نظام إدارة الصفائح المعدنية
            </Typography>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Metal Sheets Management System
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary" paragraph>
              الإصدار: 1.0.0
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              نظام متكامل لإدارة مشروع الصفائح المعدنية
            </Typography>
            <Typography variant="caption" color="text.disabled" display="block">
              © {new Date().getFullYear()} جميع الحقوق محفوظة
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleAboutClose} variant="contained">
            إغلاق
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default UserMenu;
