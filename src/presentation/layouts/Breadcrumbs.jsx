/**
 * Breadcrumbs Component
 * Navigation breadcrumbs showing current location
 */

import { useLocation, useNavigate } from 'react-router-dom';
import {
  Breadcrumbs as MuiBreadcrumbs,
  Link,
  Typography,
  Box,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Dashboard as DashboardIcon,
  ShoppingCart as ShoppingCartIcon,
  People as PeopleIcon,
  LocalShipping as LocalShippingIcon,
  Inventory as InventoryIcon,
  MoneyOff as MoneyOffIcon,
  Payment as PaymentIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';

/**
 * Route configuration with breadcrumb labels
 */
const routeConfig = {
  '/dashboard': {
    label: 'لوحة التحكم',
    icon: DashboardIcon,
    parent: null,
  },
  '/sales': {
    label: 'المبيعات',
    icon: ShoppingCartIcon,
    parent: null,
  },
  '/customers': {
    label: 'الزبائن',
    icon: PeopleIcon,
    parent: null,
  },
  '/suppliers': {
    label: 'الموردين',
    icon: LocalShippingIcon,
    parent: null,
  },
  '/inventory': {
    label: 'المخزون',
    icon: InventoryIcon,
    parent: null,
  },
  '/expenses': {
    label: 'المصروفات',
    icon: MoneyOffIcon,
    parent: null,
  },
  '/payments': {
    label: 'الدفعات',
    icon: PaymentIcon,
    parent: null,
  },
  '/reports': {
    label: 'التقارير',
    icon: AssessmentIcon,
    parent: null,
  },
  '/settings': {
    label: 'الإعدادات',
    icon: SettingsIcon,
    parent: null,
  },
};

/**
 * Breadcrumbs Component
 */
const Breadcrumbs = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Get breadcrumb path
  const getBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter(x => x);
    const breadcrumbs = [];

    // Home breadcrumb
    breadcrumbs.push({
      label: 'الرئيسية',
      path: '/dashboard',
      icon: HomeIcon,
    });

    // Current path breadcrumb
    if (pathnames.length > 0) {
      const currentPath = `/${pathnames.join('/')}`;
      const routeInfo = routeConfig[currentPath];

      if (routeInfo) {
        breadcrumbs.push({
          label: routeInfo.label,
          path: currentPath,
          icon: routeInfo.icon,
          isLast: true,
        });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  // Don't show breadcrumbs on dashboard (home page)
  if (location.pathname === '/dashboard' || location.pathname === '/') {
    return null;
  }

  const handleClick = (event, path) => {
    event.preventDefault();
    navigate(path);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        py: 1,
        px: { xs: 0, sm: 0 },
      }}
    >
      <MuiBreadcrumbs
        separator={<NavigateNextIcon fontSize="small" sx={{ transform: 'rotate(180deg)' }} />}
        aria-label="breadcrumb"
        maxItems={isMobile ? 2 : 4}
        sx={{
          '& .MuiBreadcrumbs-separator': {
            mx: { xs: 0.5, sm: 1 },
          },
        }}
      >
        {breadcrumbs.map((breadcrumb, index) => {
          const Icon = breadcrumb.icon;
          const isLast = breadcrumb.isLast || index === breadcrumbs.length - 1;

          return isLast ? (
            <Box
              key={breadcrumb.path}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                color: 'text.primary',
              }}
            >
              {!isMobile && Icon && <Icon fontSize="small" />}
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ fontSize: { xs: '0.875rem', sm: '0.9375rem' } }}
              >
                {breadcrumb.label}
              </Typography>
            </Box>
          ) : (
            <Link
              key={breadcrumb.path}
              href={breadcrumb.path}
              onClick={e => handleClick(e, breadcrumb.path)}
              underline="hover"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                color: 'text.secondary',
                cursor: 'pointer',
                '&:hover': {
                  color: 'primary.main',
                },
              }}
            >
              {!isMobile && Icon && <Icon fontSize="small" />}
              <Typography
                variant="body2"
                sx={{ fontSize: { xs: '0.875rem', sm: '0.9375rem' } }}
              >
                {breadcrumb.label}
              </Typography>
            </Link>
          );
        })}
      </MuiBreadcrumbs>
    </Box>
  );
};

export default Breadcrumbs;
