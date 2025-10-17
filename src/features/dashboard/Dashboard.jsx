// src/features/dashboard/Dashboard.jsx
import { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, IconButton } from '@mui/material';
import {
  Add as AddIcon,
  Inventory2 as InventoryIcon,
  ContentCut as LeftoverIcon,
  Payment as PaymentIcon,
  Receipt as InvoiceIcon,
  Person as PersonIcon,
  LocalShipping as SupplierIcon,
  AccessTime as TimeIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';

export default function DashboardTab() {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format date in Arabic
  const formatDate = (date) => {
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = [
      'يناير', 'فبراير', 'مارس', 'إبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];

    const dayName = days[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${dayName}، ${day} ${month} ${year}`;
  };

  // Format time
  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  // Quick action shortcuts
  const shortcuts = [
    {
      title: 'إضافة دفعة مخزون',
      description: 'إضافة صفائح معدنية جديدة',
      icon: <InventoryIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      bgColor: '#e3f2fd',
      action: () => {
        // Navigate to inventory tab first
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 4 } });
        window.dispatchEvent(navEvent);

        // Then trigger dialog after tab is mounted (300ms delay)
        setTimeout(() => {
          const event = new CustomEvent('openAddBatch');
          window.dispatchEvent(event);
        }, 300);
      }
    },
    {
      title: 'إضافة بقايا',
      description: 'تسجيل بقايا من القص',
      icon: <LeftoverIcon sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
      bgColor: '#fff3e0',
      action: () => {
        // Navigate to inventory tab first
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 4 } });
        window.dispatchEvent(navEvent);

        // Then trigger dialog after tab is mounted (300ms delay)
        setTimeout(() => {
          const event = new CustomEvent('openAddRemnant');
          window.dispatchEvent(event);
        }, 300);
      }
    },
    {
      title: 'إنشاء فاتورة',
      description: 'إنشاء فاتورة مبيعات جديدة',
      icon: <InvoiceIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
      bgColor: '#e8f5e9',
      action: () => {
        // Navigate to sales tab first
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 1 } });
        window.dispatchEvent(navEvent);

        // Then trigger dialog after tab is mounted (300ms delay)
        setTimeout(() => {
          const event = new CustomEvent('openCreateInvoice');
          window.dispatchEvent(event);
        }, 300);
      }
    },
    {
      title: 'دفعة عميل',
      description: 'تسجيل دفعة من عميل',
      icon: <PersonIcon sx={{ fontSize: 40 }} />,
      color: '#9c27b0',
      bgColor: '#f3e5f5',
      action: () => {
        // Navigate to payments tab first
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 6 } });
        window.dispatchEvent(navEvent);

        // Then trigger dialog after tab is mounted (300ms delay)
        setTimeout(() => {
          const event = new CustomEvent('openAddPayment', { detail: { type: 'customer' } });
          window.dispatchEvent(event);
        }, 300);
      }
    },
    {
      title: 'دفعة مورد',
      description: 'تسجيل دفعة لمورد',
      icon: <SupplierIcon sx={{ fontSize: 40 }} />,
      color: '#d32f2f',
      bgColor: '#ffebee',
      action: () => {
        // Navigate to payments tab first
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 6 } });
        window.dispatchEvent(navEvent);

        // Then trigger dialog after tab is mounted (300ms delay)
        setTimeout(() => {
          const event = new CustomEvent('openAddPayment', { detail: { type: 'supplier' } });
          window.dispatchEvent(event);
        }, 300);
      }
    },
    {
      title: 'الدفعات',
      description: 'إدارة جميع الدفعات',
      icon: <PaymentIcon sx={{ fontSize: 40 }} />,
      color: '#0288d1',
      bgColor: '#e1f5fe',
      action: () => {
        // Navigate to payments tab
        const event = new CustomEvent('navigateToTab', { detail: { tab: 6 } });
        window.dispatchEvent(event);
      }
    }
  ];

  return (
    <Box>
      {/* Header with Date and Time */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              لوحة التحكم
            </Typography>
            <Typography variant="body1" color="text.secondary" fontSize="1.0625rem">
              مرحباً بك في نظام إدارة الصفائح المعدنية
            </Typography>
          </Box>

          {/* Date and Time Display */}
          <Card
            sx={{
              minWidth: 300,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CalendarIcon sx={{ fontSize: 20 }} />
                <Typography variant="body1" fontWeight={600}>
                  {formatDate(currentTime)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TimeIcon sx={{ fontSize: 20 }} />
                <Typography variant="h5" fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                  {formatTime(currentTime)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Quick Action Shortcuts */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3 }}>
          الإجراءات السريعة
        </Typography>

        <Grid container spacing={3}>
          {shortcuts.map((shortcut, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    borderColor: shortcut.color
                  }
                }}
                onClick={shortcut.action}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" fontWeight={700} gutterBottom>
                        {shortcut.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                        {shortcut.description}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        backgroundColor: shortcut.bgColor,
                        color: shortcut.color,
                        borderRadius: 2,
                        p: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        ml: 2
                      }}
                    >
                      {shortcut.icon}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                    <IconButton
                      size="small"
                      sx={{
                        backgroundColor: shortcut.color,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: shortcut.color,
                          opacity: 0.9
                        }
                      }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                    <Typography variant="body2" fontWeight={600} color={shortcut.color}>
                      اضغط للإضافة
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Welcome Message */}
      <Card
        sx={{
          mt: 4,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
          border: '2px solid',
          borderColor: 'primary.main'
        }}
      >
        <CardContent sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" fontWeight={600} gutterBottom color="primary">
            💡 نصيحة سريعة
          </Typography>
          <Typography color="text.secondary" fontSize="0.9375rem">
            استخدم الإجراءات السريعة أعلاه للوصول المباشر إلى الوظائف الأكثر استخداماً في النظام
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
