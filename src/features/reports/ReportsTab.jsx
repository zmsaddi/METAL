/**
 * Reports Tab - Comprehensive Analytics & Reporting
 * Refactored with repository pattern, loading states, and enhanced UI
 */

import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';

import AssessmentIcon from '@mui/icons-material/Assessment';
import InventoryIcon from '@mui/icons-material/Inventory2';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import TimelineIcon from '@mui/icons-material/Timeline';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

import { useUIStore } from '@state/hooks/useStores';
import batchesRepository from '@data/repositories/BatchesRepository';
import sheetsRepository from '@data/repositories/SheetsRepository';
import invoicesRepository from '@data/repositories/InvoicesRepository';
import invoiceItemsRepository from '@data/repositories/InvoiceItemsRepository';
import customersRepository from '@data/repositories/CustomersRepository';
import suppliersRepository from '@data/repositories/SuppliersRepository';
import paymentsRepository from '@data/repositories/PaymentsRepository';
import expensesRepository from '@data/repositories/ExpensesRepository';
import logger from '@services/logger';

const fmt = (n) => Number(n ?? 0).toLocaleString('ar-EG', { maximumFractionDigits: 2 });

export default function ReportsTab() {
  const { showError } = useUIStore();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);

  // Date filters - Default to current month
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Data
  const [batches, setBatches] = useState([]);
  const [sheets, setSheets] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      logger.info('[Reports] Loading data');

      // Set default date range (current month)
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const fromDate = firstDay.toISOString().split('T')[0];
      const toDate = now.toISOString().split('T')[0];
      setDateFrom(fromDate);
      setDateTo(toDate);

      // Load all data in parallel
      const [batchesData, sheetsData, invoicesData, customersData, suppliersData] =
        await Promise.all([
          batchesRepository.findAll(),
          sheetsRepository.findAll(),
          invoicesRepository.findAll(),
          customersRepository.findAll(),
          suppliersRepository.findAll(),
        ]);

      setBatches(batchesData);
      setSheets(sheetsData);
      setInvoices(invoicesData);
      setCustomers(customersData);
      setSuppliers(suppliersData);

      logger.info('[Reports] Data loaded successfully');
    } catch (error) {
      logger.error('[Reports] Error loading data', error);
      showError('فشل في تحميل بيانات التقارير');
    } finally {
      setLoading(false);
    }
  };

  // Filtered invoices by date
  const filteredInvoices = useMemo(() => {
    if (!dateFrom && !dateTo) return invoices;
    return invoices.filter((inv) => {
      const invDate = inv.invoice_date;
      if (dateFrom && invDate < dateFrom) return false;
      if (dateTo && invDate > dateTo) return false;
      return true;
    });
  }, [invoices, dateFrom, dateTo]);

  const setDateRange = (type) => {
    const now = new Date();
    let from, to;

    if (type === 'today') {
      from = to = now.toISOString().split('T')[0];
    } else if (type === 'month') {
      from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      to = now.toISOString().split('T')[0];
    } else if (type === 'year') {
      from = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
      to = now.toISOString().split('T')[0];
    }

    setDateFrom(from);
    setDateTo(to);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          التقارير والتحليلات
        </Typography>
        <Typography variant="body1" color="text.secondary" fontSize="1.0625rem">
          تقارير شاملة عن المخزون، المبيعات، المشتريات، والحسابات
        </Typography>
      </Box>

      {/* Date Filter */}
      <Card sx={{ borderRadius: 3, mb: 3, boxShadow: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="date"
                label="من تاريخ"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ fontSize: '1rem' }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="date"
                label="إلى تاريخ"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ fontSize: '1rem' }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => setDateRange('today')}
                  sx={{ fontSize: '1rem' }}
                >
                  اليوم
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => setDateRange('month')}
                  sx={{ fontSize: '1rem' }}
                >
                  الشهر الحالي
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => setDateRange('year')}
                  sx={{ fontSize: '1rem' }}
                >
                  السنة الحالية
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card sx={{ borderRadius: 3, mb: 3, boxShadow: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<InventoryIcon />}
            iconPosition="start"
            label={
              <Typography fontSize="1rem" fontWeight={600}>
                تقرير المخزون
              </Typography>
            }
          />
          <Tab
            icon={<ShoppingCartIcon />}
            iconPosition="start"
            label={
              <Typography fontSize="1rem" fontWeight={600}>
                تقرير المبيعات
              </Typography>
            }
          />
          <Tab
            icon={<LocalShippingIcon />}
            iconPosition="start"
            label={
              <Typography fontSize="1rem" fontWeight={600}>
                تقرير المشتريات
              </Typography>
            }
          />
          <Tab
            icon={<AccountBalanceIcon />}
            iconPosition="start"
            label={
              <Typography fontSize="1rem" fontWeight={600}>
                تقرير الحسابات
              </Typography>
            }
          />
          <Tab
            icon={<TimelineIcon />}
            iconPosition="start"
            label={
              <Typography fontSize="1rem" fontWeight={600}>
                ملخص النشاط
              </Typography>
            }
          />
        </Tabs>
      </Card>

      {/* Tab Content */}
      {tabValue === 0 && <InventoryReport sheets={sheets} batches={batches} />}
      {tabValue === 1 && (
        <SalesReport invoices={filteredInvoices} dateFrom={dateFrom} dateTo={dateTo} />
      )}
      {tabValue === 2 && (
        <PurchaseReport batches={batches} suppliers={suppliers} dateFrom={dateFrom} dateTo={dateTo} />
      )}
      {tabValue === 3 && <AccountsReport customers={customers} suppliers={suppliers} />}
      {tabValue === 4 && <ActivityReport invoices={filteredInvoices} sheets={sheets} />}
    </Box>
  );
}

/* ────────────────────────────────────────────────────────────────
   1. تقرير المخزون
──────────────────────────────────────────────────────────────── */
function InventoryReport({ sheets, batches }) {
  const stats = useMemo(() => {
    const totalSheets = sheets.length;
    const totalQuantity = sheets.reduce((sum, s) => sum + (s.quantity || 0), 0);
    const inStock = sheets.filter((s) => s.quantity > 0).length;
    const lowStock = sheets.filter((s) => s.quantity > 0 && s.quantity < 10).length;
    const outOfStock = sheets.filter((s) => s.quantity === 0).length;

    // Calculate total value (simplified - price_per_kg * weight * quantity)
    const totalValue = sheets.reduce((sum, s) => {
      const qty = s.quantity || 0;
      const price = s.price_per_kg || 0;
      const weight = s.weight_per_sheet_kg || 0;
      return sum + qty * price * weight;
    }, 0);

    return { totalSheets, totalQuantity, inStock, lowStock, outOfStock, totalValue };
  }, [sheets]);

  const topItems = useMemo(() => {
    return [...sheets]
      .filter((s) => s.quantity > 0)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  }, [sheets]);

  return (
    <Box>
      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي الأصناف
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.totalSheets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي القطع
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.totalQuantity}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                قيمة المخزون
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalValue)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                متوفر
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.inStock}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                مخزون منخفض
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.lowStock}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alerts */}
      {stats.outOfStock > 0 && (
        <Alert severity="error" sx={{ mb: 2, fontSize: '1rem' }}>
          تحذير: يوجد {stats.outOfStock} صنف نفذ من المخزون
        </Alert>
      )}
      {stats.lowStock > 0 && (
        <Alert severity="warning" sx={{ mb: 2, fontSize: '1rem' }}>
          تنبيه: يوجد {stats.lowStock} صنف بكمية أقل من 10 قطع
        </Alert>
      )}

      {/* Top Items */}
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            أكثر 10 أصناف مخزوناً
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="1rem">
                      الكود
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="1rem">
                      الأبعاد
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      الكمية
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      سعر/كغ
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      الحالة
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary" py={2} fontSize="1rem">
                        لا توجد أصناف في المخزون
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  topItems.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography fontSize="0.9375rem" fontWeight={600}>
                          {item.code}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.9375rem">
                          {item.length_mm}×{item.width_mm}×{item.thickness_mm} مم
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={item.quantity}
                          color="primary"
                          size="small"
                          sx={{ fontSize: '0.875rem', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontSize="0.9375rem">
                          {item.price_per_kg ? fmt(item.price_per_kg) : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={item.quantity < 10 ? 'منخفض' : 'جيد'}
                          color={item.quantity < 10 ? 'warning' : 'success'}
                          size="small"
                          sx={{ fontSize: '0.875rem' }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}

/* ────────────────────────────────────────────────────────────────
   2. تقرير المبيعات
──────────────────────────────────────────────────────────────── */
function SalesReport({ invoices, dateFrom, dateTo }) {
  const stats = useMemo(() => {
    const totalInvoices = invoices.length;
    const totalSales = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
    const totalRemaining = totalSales - totalPaid;
    const avgInvoiceValue = totalInvoices > 0 ? totalSales / totalInvoices : 0;

    return { totalInvoices, totalSales, totalPaid, totalRemaining, avgInvoiceValue };
  }, [invoices]);

  const topCustomers = useMemo(() => {
    const customerMap = {};
    invoices.forEach((inv) => {
      if (!inv.customer_id) return;
      if (!customerMap[inv.customer_id]) {
        customerMap[inv.customer_id] = {
          id: inv.customer_id,
          name: inv.customer_name || 'غير محدد',
          total: 0,
          count: 0,
        };
      }
      customerMap[inv.customer_id].total += inv.total_amount || 0;
      customerMap[inv.customer_id].count += 1;
    });

    return Object.values(customerMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [invoices]);

  return (
    <Box>
      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                عدد الفواتير
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.totalInvoices}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي المبيعات
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalSales)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                المدفوع
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalPaid)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                المتبقي
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalRemaining)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                متوسط الفاتورة
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.avgInvoiceValue)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Period Info */}
      <Alert severity="info" sx={{ mb: 3, fontSize: '1rem' }}>
        الفترة: من {dateFrom} إلى {dateTo}
      </Alert>

      {/* Top Customers */}
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            أفضل 10 زبائن
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="1rem">
                      الزبون
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      عدد الفواتير
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      إجمالي المبيعات
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      متوسط الفاتورة
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <Typography color="text.secondary" py={2} fontSize="1rem">
                        لا توجد مبيعات في الفترة المحددة
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  topCustomers.map((c, index) => (
                    <TableRow key={c.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={index + 1}
                            size="small"
                            color="primary"
                            sx={{ fontSize: '0.875rem' }}
                          />
                          <Typography fontSize="0.9375rem" fontWeight={600}>
                            {c.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontSize="0.9375rem">{c.count}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontWeight={600} color="primary" fontSize="0.9375rem">
                          {fmt(c.total)} د.ع
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontSize="0.9375rem">
                          {fmt(c.total / c.count)} د.ع
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}

/* ────────────────────────────────────────────────────────────────
   3. تقرير المشتريات
──────────────────────────────────────────────────────────────── */
function PurchaseReport({ batches, suppliers, dateFrom, dateTo }) {
  const filteredBatches = useMemo(() => {
    if (!dateFrom && !dateTo) return batches;
    return batches.filter((batch) => {
      const batchDate = batch.received_date;
      if (dateFrom && batchDate < dateFrom) return false;
      if (dateTo && batchDate > dateTo) return false;
      return true;
    });
  }, [batches, dateFrom, dateTo]);

  const stats = useMemo(() => {
    const totalBatches = filteredBatches.length;
    const totalCost = filteredBatches.reduce((sum, b) => sum + (b.total_cost || 0), 0);
    const totalQuantity = filteredBatches.reduce((sum, b) => sum + (b.quantity || 0), 0);
    const avgBatchCost = totalBatches > 0 ? totalCost / totalBatches : 0;

    return { totalBatches, totalCost, totalQuantity, avgBatchCost };
  }, [filteredBatches]);

  const bySupplier = useMemo(() => {
    const supplierMap = {};
    filteredBatches.forEach((batch) => {
      const supplierId = batch.supplier_id;
      if (!supplierMap[supplierId]) {
        const supplier = suppliers.find((s) => s.id === supplierId);
        supplierMap[supplierId] = {
          id: supplierId,
          name: supplier?.name || 'غير محدد',
          count: 0,
          totalCost: 0,
          totalQuantity: 0,
        };
      }
      supplierMap[supplierId].count += 1;
      supplierMap[supplierId].totalCost += batch.total_cost || 0;
      supplierMap[supplierId].totalQuantity += batch.quantity || 0;
    });

    return Object.values(supplierMap).sort((a, b) => b.totalCost - a.totalCost);
  }, [filteredBatches, suppliers]);

  return (
    <Box>
      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                عدد الدفعات
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.totalBatches}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي التكلفة
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalCost)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي الكمية
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {stats.totalQuantity} قطعة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                متوسط تكلفة الدفعة
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.avgBatchCost)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Period Info */}
      <Alert severity="info" sx={{ mb: 3, fontSize: '1rem' }}>
        الفترة: من {dateFrom} إلى {dateTo}
      </Alert>

      {/* By Supplier */}
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            المشتريات حسب المورد
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="1rem">
                      المورد
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      عدد الدفعات
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      الكمية
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      التكلفة الإجمالية
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700} fontSize="1rem">
                      متوسط التكلفة
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bySupplier.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary" py={2} fontSize="1rem">
                        لا توجد مشتريات في الفترة المحددة
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  bySupplier.map((supplier, index) => (
                    <TableRow key={supplier.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={index + 1}
                            size="small"
                            color="secondary"
                            sx={{ fontSize: '0.875rem' }}
                          />
                          <Typography fontSize="0.9375rem" fontWeight={600}>
                            {supplier.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontSize="0.9375rem">{supplier.count}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={supplier.totalQuantity}
                          size="small"
                          color="primary"
                          sx={{ fontSize: '0.875rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontWeight={600} color="error" fontSize="0.9375rem">
                          {fmt(supplier.totalCost)} د.ع
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontSize="0.9375rem">
                          {fmt(supplier.totalCost / supplier.count)} د.ع
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}

/* ────────────────────────────────────────────────────────────────
   4. تقرير الحسابات
──────────────────────────────────────────────────────────────── */
function AccountsReport({ customers, suppliers }) {
  const customerBalances = useMemo(() => {
    return customers
      .filter((c) => c.balance > 0)
      .sort((a, b) => b.balance - a.balance);
  }, [customers]);

  const supplierBalances = useMemo(() => {
    return suppliers
      .filter((s) => s.balance > 0)
      .sort((a, b) => b.balance - a.balance);
  }, [suppliers]);

  const stats = useMemo(() => {
    const totalReceivables = customerBalances.reduce((sum, c) => sum + c.balance, 0);
    const totalPayables = supplierBalances.reduce((sum, s) => sum + s.balance, 0);
    const netPosition = totalReceivables - totalPayables;

    return { totalReceivables, totalPayables, netPosition };
  }, [customerBalances, supplierBalances]);

  return (
    <Box>
      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                ذمم الزبائن (لنا)
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalReceivables)} د.ع
              </Typography>
              <Typography variant="caption" color="white" sx={{ opacity: 0.9 }}>
                {customerBalances.length} زبون مدين
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                ذمم الموردين (علينا)
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalPayables)} د.ع
              </Typography>
              <Typography variant="caption" color="white" sx={{ opacity: 0.9 }}>
                {supplierBalances.length} مورد دائن
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              background:
                stats.netPosition >= 0
                  ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                  : 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                صافي المركز المالي
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(Math.abs(stats.netPosition))} د.ع
              </Typography>
              <Typography variant="caption" color="white" sx={{ opacity: 0.9 }}>
                {stats.netPosition >= 0 ? 'رصيد إيجابي' : 'رصيد سلبي'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Top Customer Debtors */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                أكبر الزبائن المدينين (لنا)
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'grey.100' }}>
                    <TableRow>
                      <TableCell>
                        <Typography fontWeight={700} fontSize="1rem">
                          الزبون
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontWeight={700} fontSize="1rem">
                          الرصيد
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customerBalances.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={2} align="center">
                          <Typography color="text.secondary" py={2} fontSize="1rem">
                            لا توجد ديون على الزبائن
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      customerBalances.slice(0, 10).map((c, index) => (
                        <TableRow key={c.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Chip
                                label={index + 1}
                                size="small"
                                color="error"
                                sx={{ fontSize: '0.875rem' }}
                              />
                              <Typography fontSize="0.9375rem" fontWeight={600}>
                                {c.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Typography fontWeight={600} color="error" fontSize="0.9375rem">
                              {fmt(c.balance)} د.ع
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Supplier Creditors */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                أكبر الموردين الدائنين (علينا)
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'grey.100' }}>
                    <TableRow>
                      <TableCell>
                        <Typography fontWeight={700} fontSize="1rem">
                          المورد
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontWeight={700} fontSize="1rem">
                          الرصيد
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {supplierBalances.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={2} align="center">
                          <Typography color="text.secondary" py={2} fontSize="1rem">
                            لا توجد ديون على الموردين
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      supplierBalances.slice(0, 10).map((s, index) => (
                        <TableRow key={s.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Chip
                                label={index + 1}
                                size="small"
                                color="warning"
                                sx={{ fontSize: '0.875rem' }}
                              />
                              <Typography fontSize="0.9375rem" fontWeight={600}>
                                {s.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Typography fontWeight={600} color="warning.main" fontSize="0.9375rem">
                              {fmt(s.balance)} د.ع
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

/* ────────────────────────────────────────────────────────────────
   5. ملخص النشاط
──────────────────────────────────────────────────────────────── */
function ActivityReport({ invoices, sheets }) {
  const stats = useMemo(() => {
    const totalInvoices = invoices.length;
    const totalSales = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
    const avgInvoiceValue = totalInvoices > 0 ? totalSales / totalInvoices : 0;
    const collectionRate = totalSales > 0 ? (totalPaid / totalSales) * 100 : 0;
    const totalItems = sheets.reduce((sum, s) => sum + (s.quantity || 0), 0);

    return { totalInvoices, totalSales, avgInvoiceValue, collectionRate, totalItems };
  }, [invoices, sheets]);

  return (
    <Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                عدد الفواتير
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.totalInvoices}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                متوسط قيمة الفاتورة
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.avgInvoiceValue)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي المخزون
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {stats.totalItems}
              </Typography>
              <Typography variant="caption" color="white" sx={{ opacity: 0.9 }}>
                قطعة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                معدل التحصيل
              </Typography>
              <Typography variant="h4" fontWeight={700} color="white">
                {fmt(stats.collectionRate)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={2.4}>
          <Card
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              boxShadow: 3,
            }}
          >
            <CardContent>
              <Typography variant="body2" color="white" fontSize="0.9375rem">
                إجمالي المبيعات
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.totalSales)} د.ع
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Summary Alert */}
      <Alert severity="success" sx={{ mt: 3, fontSize: '1rem' }}>
        <Typography fontWeight={600} fontSize="1rem" gutterBottom>
          ملخص الأداء
        </Typography>
        <Typography fontSize="0.9375rem">
          تم إصدار {stats.totalInvoices} فاتورة بإجمالي {fmt(stats.totalSales)} دينار عراقي، بمتوسط{' '}
          {fmt(stats.avgInvoiceValue)} دينار للفاتورة الواحدة. معدل التحصيل الحالي{' '}
          {fmt(stats.collectionRate)}%.
        </Typography>
      </Alert>
    </Box>
  );
}
