import { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, IconButton, CircularProgress } from '@mui/material';
import {
  Inventory2 as InventoryIcon,
  Payment as PaymentIcon,
  Receipt as InvoiceIcon,
  Person as PersonIcon,
  LocalShipping as SupplierIcon,
  AccessTime as TimeIcon,
  CalendarToday as CalendarIcon,
  TrendingUp as TrendingUpIcon,
  MoneyOff as MoneyOffIcon,
} from '@mui/icons-material';

import customersRepository from '@data/repositories/CustomersRepository';
import suppliersRepository from '@data/repositories/SuppliersRepository';
import batchesRepository from '@data/repositories/BatchesRepository';
import invoicesRepository from '@data/repositories/InvoicesRepository';
import paymentsRepository from '@data/repositories/PaymentsRepository';
import expensesRepository from '@data/repositories/ExpensesRepository';
import { useUIStore } from '@state/hooks/useStores';
import logger from '@services/logger';
import ExchangeRateCard from './components/ExchangeRateCard';

const fmt = (n) => Number(n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

export default function DashboardTab() {
  const { showError } = useUIStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    customers: 0,
    suppliers: 0,
    batches: 0,
    invoices: 0,
    todayPayments: 0,
    todayExpenses: 0,
    customersBalance: 0,
    suppliersBalance: 0,
  });

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Load statistics
  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      logger.info('[Dashboard] Loading statistics');

      const today = new Date().toISOString().split('T')[0];

      const [
        customers,
        suppliers,
        batches,
        invoices,
        customerPayments,
        supplierPayments,
        expenses,
      ] = await Promise.all([
        customersRepository.findAll(),
        suppliersRepository.findAll(),
        batchesRepository.findAll(),
        invoicesRepository.findAll(),
        paymentsRepository.findAllCustomerPayments(),
        paymentsRepository.findAllSupplierPayments(),
        expensesRepository.findAll(),
      ]);

      const todayCustomerPayments = customerPayments.filter((p) => p.payment_date === today);
      const todaySupplierPayments = supplierPayments.filter((p) => p.payment_date === today);
      const todayExpenses = expenses.filter((e) => e.expense_date === today);

      const customersBalance = customers.reduce((sum, c) => sum + (c.balance || 0), 0);
      const suppliersBalance = suppliers.reduce((sum, s) => sum + (s.balance || 0), 0);

      const todayPaymentsTotal =
        todayCustomerPayments.reduce((sum, p) => sum + Math.abs(p.amount || 0), 0) +
        todaySupplierPayments.reduce((sum, p) => sum + Math.abs(p.amount || 0), 0);

      const todayExpensesTotal = todayExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);

      setStats({
        customers: customers.length,
        suppliers: suppliers.length,
        batches: batches.length,
        invoices: invoices.length,
        todayPayments: todayPaymentsTotal,
        todayExpenses: todayExpensesTotal,
        customersBalance,
        suppliersBalance,
      });

      logger.info('[Dashboard] Statistics loaded', stats);
    } catch (error) {
      logger.error('[Dashboard] Error loading statistics', error);
      showError('فشل في تحميل الإحصائيات');
    } finally {
      setLoading(false);
    }
  };

  // Format date in Arabic
  const formatDate = (date) => {
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = [
      'يناير',
      'فبراير',
      'مارس',
      'إبريل',
      'مايو',
      'يونيو',
      'يوليو',
      'أغسطس',
      'سبتمبر',
      'أكتوبر',
      'نوفمبر',
      'ديسمبر',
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
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 4 } });
        window.dispatchEvent(navEvent);
        setTimeout(() => {
          const event = new CustomEvent('openAddBatch');
          window.dispatchEvent(event);
        }, 300);
      },
    },
    {
      title: 'إنشاء فاتورة',
      description: 'إنشاء فاتورة مبيعات جديدة',
      icon: <InvoiceIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
      bgColor: '#e8f5e9',
      action: () => {
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 1 } });
        window.dispatchEvent(navEvent);
        setTimeout(() => {
          const event = new CustomEvent('openCreateInvoice');
          window.dispatchEvent(event);
        }, 300);
      },
    },
    {
      title: 'دفعة عميل',
      description: 'تسجيل دفعة من عميل',
      icon: <PersonIcon sx={{ fontSize: 40 }} />,
      color: '#9c27b0',
      bgColor: '#f3e5f5',
      action: () => {
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 7 } });
        window.dispatchEvent(navEvent);
        setTimeout(() => {
          const event = new CustomEvent('openAddPayment', { detail: { type: 'customer' } });
          window.dispatchEvent(event);
        }, 300);
      },
    },
    {
      title: 'دفعة مورد',
      description: 'تسجيل دفعة لمورد',
      icon: <SupplierIcon sx={{ fontSize: 40 }} />,
      color: '#d32f2f',
      bgColor: '#ffebee',
      action: () => {
        const navEvent = new CustomEvent('navigateToTab', { detail: { tab: 7 } });
        window.dispatchEvent(navEvent);
        setTimeout(() => {
          const event = new CustomEvent('openAddPayment', { detail: { type: 'supplier' } });
          window.dispatchEvent(event);
        }, 300);
      },
    },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with Date and Time */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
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
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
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

        {/* Exchange Rate Card - Under Time Card */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={4}>
            <ExchangeRateCard />
          </Grid>
        </Grid>
      </Box>

      {/* Statistics Cards */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3 }}>
          الإحصائيات
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, bgcolor: 'primary.main', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      العملاء
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {stats.customers}
                    </Typography>
                  </Box>
                  <PersonIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, bgcolor: 'error.main', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      الموردين
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {stats.suppliers}
                    </Typography>
                  </Box>
                  <SupplierIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, bgcolor: 'info.main', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      دفعات المخزون
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {stats.batches}
                    </Typography>
                  </Box>
                  <InventoryIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, bgcolor: 'success.main', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      الفواتير
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {stats.invoices}
                    </Typography>
                  </Box>
                  <InvoiceIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      دفعات اليوم
                    </Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {fmt(stats.todayPayments)} د.ع
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      مصروفات اليوم
                    </Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {fmt(stats.todayExpenses)} د.ع
                    </Typography>
                  </Box>
                  <MoneyOffIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      صافي الأرصدة
                    </Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {fmt(stats.customersBalance - stats.suppliersBalance)} د.ع
                    </Typography>
                  </Box>
                  <PaymentIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Quick Action Shortcuts */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3 }}>
          الإجراءات السريعة
        </Typography>

        <Grid container spacing={3}>
          {shortcuts.map((shortcut, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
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
                    borderColor: shortcut.color,
                  },
                }}
                onClick={shortcut.action}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        backgroundColor: shortcut.bgColor,
                        color: shortcut.color,
                        borderRadius: 2,
                        p: 2,
                        mb: 2,
                      }}
                    >
                      {shortcut.icon}
                    </Box>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      {shortcut.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                      {shortcut.description}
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
          borderColor: 'primary.main',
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
