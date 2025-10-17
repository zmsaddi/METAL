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
  Chip,
  Paper,
  InputAdornment,
  MenuItem,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import PaymentIcon from '@mui/icons-material/Payment';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';

import UnifiedFormField from '@shared/components/common/forms/UnifiedFormField';
import UnifiedFormDialog from '@shared/components/common/forms/UnifiedFormDialog';
import UnifiedConfirmDialog from '@shared/components/common/dialogs/UnifiedConfirmDialog';
import { confirmationMessages } from '@shared/theme/designSystem';
import { safeNotes } from '@shared/utils/displayHelpers';
import customersRepository from '@data/repositories/CustomersRepository';
import suppliersRepository from '@data/repositories/SuppliersRepository';
import paymentsRepository from '@data/repositories/PaymentsRepository';
import { useUIStore } from '@state/hooks/useStores';
import logger from '@services/logger';

const fmt = (n) => Number(n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

export default function PaymentsTab() {
  const { showSuccess, showError } = useUIStore();

  const [tabValue, setTabValue] = useState(0); // 0: customers, 1: suppliers
  const baseCurrencyInfo = { code: 'IQD', symbol: 'د.ع' };

  // Data
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customerPayments, setCustomerPayments] = useState([]);
  const [supplierPayments, setSupplierPayments] = useState([]);

  // Filters
  const [filterPerson, setFilterPerson] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  // Add Payment Dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPersonId, setSelectedPersonId] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('نقدي');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');

  // Confirmation Dialog
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: 'save',
    data: null,
    action: null,
  });

  // State
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const paymentMethods = [
    { id: 1, name: 'نقدي' },
    { id: 2, name: 'بطاقة ائتمان' },
    { id: 3, name: 'تحويل بنكي' },
    { id: 4, name: 'شيك' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setInitialLoading(true);
      logger.info('[PaymentsTab] Loading data');

      const [customersData, suppliersData] = await Promise.all([
        customersRepository.findAll(),
        suppliersRepository.findAll(),
      ]);

      setCustomers(customersData);
      setSuppliers(suppliersData);

      await loadPayments(customersData, suppliersData);

      logger.info('[PaymentsTab] Data loaded');
    } catch (error) {
      logger.error('[PaymentsTab] Error loading data', error);
      showError('فشل في تحميل البيانات');
    } finally {
      setInitialLoading(false);
    }
  };

  const loadPayments = async (customersData = customers, suppliersData = suppliers) => {
    try {
      // Load customer payments
      const custPayments = await paymentsRepository.findAllCustomerPayments();
      const enrichedCustomerPayments = custPayments.map((p) => {
        const customer = customersData.find((c) => c.id === p.customer_id);
        return {
          ...p,
          person_id: p.customer_id,
          person_name: customer?.name || 'غير معروف',
          person_type: 'customer',
          transaction_date: p.payment_date,
          transaction_type: 'payment',
        };
      });
      setCustomerPayments(enrichedCustomerPayments);

      // Load supplier payments
      const suppPayments = await paymentsRepository.findAllSupplierPayments();
      const enrichedSupplierPayments = suppPayments.map((p) => {
        const supplier = suppliersData.find((s) => s.id === p.supplier_id);
        return {
          ...p,
          person_id: p.supplier_id,
          person_name: supplier?.name || 'غير معروف',
          person_type: 'supplier',
          transaction_date: p.payment_date,
          transaction_type: 'payment',
        };
      });
      setSupplierPayments(enrichedSupplierPayments);

      logger.info('[PaymentsTab] Loaded payments', {
        customers: enrichedCustomerPayments.length,
        suppliers: enrichedSupplierPayments.length,
      });
    } catch (error) {
      logger.error('[PaymentsTab] Error loading payments', error);
    }
  };

  // Filtered payments
  const filteredPayments = useMemo(() => {
    const payments = tabValue === 0 ? customerPayments : supplierPayments;
    return payments
      .filter((p) => {
        if (filterPerson && p.person_id !== parseInt(filterPerson)) return false;
        if (filterDateFrom && p.transaction_date < filterDateFrom) return false;
        if (filterDateTo && p.transaction_date > filterDateTo) return false;
        return true;
      })
      .sort((a, b) => {
        const dateCompare = b.transaction_date.localeCompare(a.transaction_date);
        if (dateCompare !== 0) return dateCompare;
        return b.id - a.id;
      });
  }, [tabValue, customerPayments, supplierPayments, filterPerson, filterDateFrom, filterDateTo]);

  // Stats
  const stats = useMemo(() => {
    const total = filteredPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    const count = filteredPayments.length;
    const today = new Date().toISOString().split('T')[0];
    const todayPayments = filteredPayments.filter((p) => p.transaction_date === today);
    const todayTotal = todayPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    return { total, count, todayTotal, todayCount: todayPayments.length };
  }, [filteredPayments]);

  const openConfirm = (type, data = null, action = null) => {
    setConfirmDialog({ open: true, type, data, action });
  };

  const closeConfirm = () => {
    setConfirmDialog({ ...confirmDialog, open: false });
  };

  // Handle Add Payment
  const handleOpenDialog = () => {
    setSelectedPersonId(null);
    setPaymentAmount('');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod(paymentMethods[0]?.name || 'نقدي');
    setPaymentNotes('');
    setReferenceNumber('');
    setErrors({});
    setOpenDialog(true);
  };

  // Listen for dashboard shortcut events
  useEffect(() => {
    const handleOpenPayment = (event) => {
      const type = event.detail?.type; // 'customer' or 'supplier'

      // Switch to the correct tab
      if (type === 'customer') {
        setTabValue(0);
      } else if (type === 'supplier') {
        setTabValue(1);
      }

      // Open the dialog
      setTimeout(() => {
        handleOpenDialog();
      }, 100); // Small delay to ensure tab switch completes
    };

    window.addEventListener('openAddPayment', handleOpenPayment);

    return () => {
      window.removeEventListener('openAddPayment', handleOpenPayment);
    };
  }, [paymentMethods]);

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setErrors({});
  };

  const validatePayment = () => {
    const newErrors = {};

    if (!selectedPersonId) {
      newErrors.person = tabValue === 0 ? 'يجب اختيار زبون' : 'يجب اختيار مورد';
    }

    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) {
      newErrors.amount = 'المبلغ يجب أن يكون أكبر من صفر';
    }

    if (!paymentDate) {
      newErrors.payment_date = 'تاريخ الدفع مطلوب';
    }

    if (!paymentMethod) {
      newErrors.payment_method = 'يجب اختيار طريقة الدفع';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleActualSubmitPayment = async () => {
    if (!validatePayment()) {
      closeConfirm();
      return;
    }

    setLoading(true);
    try {
      const amount = parseFloat(paymentAmount);

      logger.info('[PaymentsTab] Recording payment', {
        type: tabValue === 0 ? 'customer' : 'supplier',
        personId: selectedPersonId,
        amount,
      });

      if (tabValue === 0) {
        // Customer payment
        await paymentsRepository.create({
          customer_id: selectedPersonId,
          amount: -amount,
          payment_type: 'incoming',
          payment_method: paymentMethod,
          payment_date: paymentDate,
          reference_number: referenceNumber || null,
          notes: paymentNotes || null,
        });

        await customersRepository.updateBalance(selectedPersonId, amount, 'subtract');
      } else {
        // Supplier payment
        await paymentsRepository.create({
          supplier_id: selectedPersonId,
          amount: -amount,
          payment_type: 'outgoing',
          payment_method: paymentMethod,
          payment_date: paymentDate,
          reference_number: referenceNumber || null,
          notes: paymentNotes || null,
        });

        await suppliersRepository.updateBalance(selectedPersonId, amount, 'subtract');
      }

      showSuccess('تم تسجيل الدفعة بنجاح');
      handleCloseDialog();
      await loadData();
    } catch (error) {
      logger.error('[PaymentsTab] Error recording payment', error);
      showError('فشل في تسجيل الدفعة');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPayment = () => {
    openConfirm('payment', null, handleActualSubmitPayment);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    switch (name) {
      case 'person':
        setSelectedPersonId(value);
        break;
      case 'amount':
        setPaymentAmount(value);
        break;
      case 'payment_date':
        setPaymentDate(value);
        break;
      case 'payment_method':
        setPaymentMethod(value);
        break;
      case 'reference_number':
        setReferenceNumber(value);
        break;
      case 'notes':
        setPaymentNotes(value);
        break;
      default:
        break;
    }

    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleClearFilters = () => {
    setFilterPerson('');
    setFilterDateFrom('');
    setFilterDateTo('');
  };

  const personList = tabValue === 0 ? customers : suppliers;
  const personLabel = tabValue === 0 ? 'الزبون' : 'المورد';

  if (initialLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          إدارة الدفعات
        </Typography>
        <Typography variant="body1" color="text.secondary" fontSize="1.0625rem">
          تسجيل ومتابعة دفعات الزبائن والموردين
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent>
              <Typography variant="body2" color="white" gutterBottom fontSize="0.9375rem">
                إجمالي الدفعات
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.total)} {baseCurrencyInfo.symbol}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3, bgcolor: 'success.main' }}>
            <CardContent>
              <Typography variant="body2" color="white" gutterBottom fontSize="0.9375rem">
                عدد الدفعات
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {stats.count}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3, bgcolor: 'info.main' }}>
            <CardContent>
              <Typography variant="body2" color="white" gutterBottom fontSize="0.9375rem">
                دفعات اليوم
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {fmt(stats.todayTotal)} {baseCurrencyInfo.symbol}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: 3, bgcolor: 'warning.main' }}>
            <CardContent>
              <Typography variant="body2" color="white" gutterBottom fontSize="0.9375rem">
                عدد دفعات اليوم
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {stats.todayCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => {
            setTabValue(newValue);
            handleClearFilters();
          }}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<PersonIcon />}
            iconPosition="start"
            label={<Typography fontSize="1rem" fontWeight={600}>دفعات الزبائن</Typography>}
          />
          <Tab
            icon={<BusinessIcon />}
            iconPosition="start"
            label={<Typography fontSize="1rem" fontWeight={600}>دفعات الموردين</Typography>}
          />
        </Tabs>
      </Card>

      {/* Filters & Actions */}
      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>{personLabel}</InputLabel>
                <Select value={filterPerson} onChange={(e) => setFilterPerson(e.target.value)} label={personLabel}>
                  <MenuItem value="">الكل</MenuItem>
                  {personList.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="date"
                label="من تاريخ"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="date"
                label="إلى تاريخ"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="مسح الفلاتر">
                  <IconButton onClick={handleClearFilters} color="error">
                    <ClearIcon />
                  </IconButton>
                </Tooltip>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={handleOpenDialog}
                  fullWidth
                  sx={{ fontWeight: 700 }}
                >
                  تسجيل دفعة
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell>
                <Typography fontWeight={700} fontSize="1rem">
                  التاريخ
                </Typography>
              </TableCell>
              <TableCell>
                <Typography fontWeight={700} fontSize="1rem">
                  {personLabel}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography fontWeight={700} fontSize="1rem">
                  طريقة الدفع
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography fontWeight={700} fontSize="1rem">
                  المبلغ
                </Typography>
              </TableCell>
              <TableCell>
                <Typography fontWeight={700} fontSize="1rem">
                  الملاحظات
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography color="text.secondary" py={3} fontSize="1rem">
                    لا توجد دفعات
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredPayments.map((payment) => (
                <TableRow key={payment.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} fontSize="0.9375rem">
                      {payment.transaction_date}
                    </Typography>
                    {payment.reference_number && (
                      <Typography variant="caption" color="text.secondary" fontSize="0.8125rem">
                        مرجع: {payment.reference_number}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontSize="0.9375rem">
                      {payment.person_name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={payment.payment_method} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={`${fmt(Math.abs(payment.amount))} ${baseCurrencyInfo.symbol}`}
                      color="success"
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.875rem' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                      {safeNotes(payment.notes) || '—'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Payment Dialog */}
      <UnifiedFormDialog
        open={openDialog}
        onClose={handleCloseDialog}
        onSubmit={handleSubmitPayment}
        title={`تسجيل دفعة ${tabValue === 0 ? 'زبون' : 'مورد'}`}
        subtitle="أدخل بيانات الدفعة"
        submitText="تسجيل الدفعة"
        loading={loading}
      >
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <UnifiedFormField
              label={personLabel}
              value={selectedPersonId || ''}
              onChange={handleInputChange}
              name="person"
              select
              required
              error={errors.person}
            >
              {personList.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </UnifiedFormField>
          </Grid>

          <Grid item xs={12}>
            <UnifiedFormField
              label="المبلغ المدفوع"
              value={paymentAmount}
              onChange={handleInputChange}
              name="amount"
              type="number"
              required
              error={errors.amount}
              inputProps={{ step: 0.01, min: 0.01 }}
              InputProps={{
                endAdornment: <InputAdornment position="end">{baseCurrencyInfo.symbol}</InputAdornment>,
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="تاريخ الدفعة"
              value={paymentDate}
              onChange={handleInputChange}
              name="payment_date"
              type="date"
              required
              error={errors.payment_date}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="طريقة الدفع"
              value={paymentMethod}
              onChange={handleInputChange}
              name="payment_method"
              select
              required
              error={errors.payment_method}
            >
              {paymentMethods.map((pm) => (
                <MenuItem key={pm.id} value={pm.name}>
                  {pm.name}
                </MenuItem>
              ))}
            </UnifiedFormField>
          </Grid>

          <Grid item xs={12}>
            <UnifiedFormField
              label="رقم المرجع"
              value={referenceNumber}
              onChange={handleInputChange}
              name="reference_number"
              helperText="اختياري - رقم الشيك، رقم التحويل، إلخ"
            />
          </Grid>

          <Grid item xs={12}>
            <UnifiedFormField
              label="ملاحظات"
              value={paymentNotes}
              onChange={handleInputChange}
              name="notes"
              multiline
              rows={2}
            />
          </Grid>
        </Grid>
      </UnifiedFormDialog>

      {/* Confirmation Dialog */}
      <UnifiedConfirmDialog
        open={confirmDialog.open}
        onClose={closeConfirm}
        onConfirm={async () => {
          await confirmDialog.action();
          closeConfirm();
        }}
        {...confirmationMessages[confirmDialog.type]}
        message={
          confirmDialog.type === 'payment'
            ? `تسجيل دفعة بمبلغ ${fmt(parseFloat(paymentAmount) || 0)} ${baseCurrencyInfo.symbol}؟`
            : confirmationMessages[confirmDialog.type]?.message
        }
        loading={loading}
      />
    </Box>
  );
}
