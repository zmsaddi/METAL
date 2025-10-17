/**
 * MobileDrawer Component
 * Mobile navigation drawer with menu items
 */

import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  IconButton,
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
  Close as CloseIcon,
} from '@mui/icons-material';

/**
 * Navigation menu items
 */
const menuItems = [
  {
    label: 'لوحة التحكم',
    icon: DashboardIcon,
    path: '/dashboard',
    description: 'نظرة عامة على العمليات',
  },
  {
    label: 'المبيعات',
    icon: ShoppingCartIcon,
    path: '/sales',
    description: 'إدارة الفواتير والمبيعات',
    badge: 0,
  },
  {
    label: 'الزبائن',
    icon: PeopleIcon,
    path: '/customers',
    description: 'إدارة بيانات الزبائن',
  },
  {
    label: 'الموردين',
    icon: LocalShippingIcon,
    path: '/suppliers',
    description: 'إدارة بيانات الموردين',
  },
  {
    label: 'المخزون',
    icon: InventoryIcon,
    path: '/inventory',
    description: 'إدارة الدفعات والبقايا',
    badge: 0,
  },
  {
    label: 'المصروفات',
    icon: MoneyOffIcon,
    path: '/expenses',
    description: 'تسجيل المصروفات',
  },
  {
    label: 'الدفعات',
    icon: PaymentIcon,
    path: '/payments',
    description: 'سجل الدفعات',
  },
  {
    label: 'التقارير',
    icon: AssessmentIcon,
    path: '/reports',
    description: 'التقارير والتحليلات',
  },
  {
    label: 'الإعدادات',
    icon: SettingsIcon,
    path: '/settings',
    description: 'إعدادات النظام',
  },
];

/**
 * MobileDrawer Component
 */
const MobileDrawer = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = path => {
    navigate(path);
    onClose();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 280,
          maxWidth: '80vw',
        },
      }}
    >
      {/* Drawer Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          background: theme =>
            theme.palette.mode === 'light'
              ? 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)'
              : 'linear-gradient(135deg, #42a5f5 0%, #1976d2 100%)',
          color: 'white',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          القائمة
        </Typography>
        <IconButton
          edge="end"
          color="inherit"
          onClick={onClose}
          aria-label="إغلاق القائمة"
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider />

      {/* Navigation Menu */}
      <List sx={{ pt: 1 }}>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                onClick={() => handleNavigate(item.path)}
                selected={isActive}
                sx={{
                  py: 1.5,
                  px: 2,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.contrastText',
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive ? 'inherit' : 'text.secondary',
                  }}
                >
                  {item.badge !== undefined && item.badge > 0 ? (
                    <Badge badgeContent={item.badge} color="error">
                      <Icon />
                    </Badge>
                  ) : (
                    <Icon />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  secondary={!isActive ? item.description : null}
                  secondaryTypographyProps={{
                    fontSize: '0.75rem',
                    sx: { mt: 0.25 },
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ mt: 'auto' }} />

      {/* Drawer Footer */}
      <Box
        sx={{
          p: 2,
          textAlign: 'center',
          backgroundColor: 'background.default',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          نظام إدارة الصفائح المعدنية
        </Typography>
        <Typography variant="caption" display="block" color="text.disabled">
          v1.0.0
        </Typography>
      </Box>
    </Drawer>
  );
};

export default MobileDrawer;
