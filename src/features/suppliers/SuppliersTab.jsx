import { useEffect, useMemo, useState } from 'react';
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
  Paper,
  IconButton,
  Tooltip,
  InputAdornment,
  Chip,
  Divider,
  Tabs,
  Tab,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import BusinessIcon from '@mui/icons-material/Business';
import SearchIcon from '@mui/icons-material/Search';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PaymentIcon from '@mui/icons-material/Payment';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import VisibilityIcon from '@mui/icons-material/Visibility';

import UnifiedFormField from '@shared/components/common/forms/UnifiedFormField';
import UnifiedFormDialog from '@shared/components/common/forms/UnifiedFormDialog';
import UnifiedConfirmDialog from '@shared/components/common/dialogs/UnifiedConfirmDialog';
import { confirmationMessages } from '@shared/theme/designSystem';
import { safeNotes, safeCompanyName } from '@shared/utils/displayHelpers';
import suppliersRepository from '@data/repositories/SuppliersRepository';
import paymentsRepository from '@data/repositories/PaymentsRepository';
import batchesRepository from '@data/repositories/BatchesRepository';
import { useUIStore } from '@state/hooks/useStores';
import logger from '@services/logger';

const emptyForm = {
  name: '',
  company_name: '',
  phone: '',
  phone2: '',
  address: '',
  email: '',
  tax_number: '',
  notes: '',
};

const emptyPayment = {
  amount: '',
  payment_date: new Date().toISOString().split('T')[0],
  payment_method: 'نقدي',
  reference_number: '',
  notes: '',
};

function TabPanel({ children, value, index }) {
  return value === index ? <Box sx={{ py: 2 }}>{children}</Box> : null;
}

const fmt = (n) => Number(n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

export default function SuppliersTab() {
  const { showSuccess, showError } = useUIStore();

  const [suppliers, setSuppliers] = useState([]);
  const [filter, setFilter] = useState('');
  const [currentTab, setCurrentTab] = useState(0);

  // dialog states
  const [open, setOpen] = useState(false);
  const [openStatementDialog, setOpenStatementDialog] = useState(false);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [openBatchDialog, setOpenBatchDialog] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [statement, setStatement] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [paymentData, setPaymentData] = useState(emptyPayment);

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: 'save',
    data: null,
    action: null,
  });
  const [errors, setErrors] = useState({});
  const [paymentErrors, setPaymentErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const paymentMethods = [
    { id: 1, name: 'نقدي' },
    { id: 2, name: 'بطاقة ائتمان' },
    { id: 3, name: 'تحويل بنكي' },
    { id: 4, name: 'شيك' },
  ];

  const baseCurrencyInfo = { code: 'IQD', symbol: 'د.ع' };

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setInitialLoading(true);
      logger.info('[SuppliersTab] Loading suppliers data');

      const list = await suppliersRepository.findAll();
      setSuppliers(list);

      logger.info('[SuppliersTab] Loaded suppliers', { count: list.length });
    } catch (error) {
      logger.error('[SuppliersTab] Error loading suppliers', error);
      showError('فشل في تحميل بيانات الموردين');
    } finally {
      setInitialLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter((s) =>
      [s.name, s.company_name, s.phone, s.phone2, s.address, s.email]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [suppliers, filter]);

  const openConfirm = (type, data = null, action = null) => {
    setConfirmDialog({ open: true, type, data, action });
  };

  const closeConfirm = () => {
    setConfirmDialog({ ...confirmDialog, open: false });
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setOpen(true);
  };

  const openEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name || '',
      company_name: s.company_name || '',
      phone: s.phone || '',
      phone2: s.phone2 || '',
      address: s.address || '',
      email: s.email || '',
      tax_number: s.tax_number || '',
      notes: s.notes || '',
    });
    setErrors({});
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'اسم المورد مطلوب';
    }

    if (!form.phone.trim()) {
      newErrors.phone = 'رقم الهاتف مطلوب';
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleActualSave = async () => {
    if (!validateForm()) {
      closeConfirm();
      return;
    }

    setLoading(true);
    try {
      logger.info('[SuppliersTab] Saving supplier', { isEdit: !!editingId });

      if (editingId) {
        await suppliersRepository.update(editingId, form);
        showSuccess('تم تحديث المورد بنجاح');
      } else {
        await suppliersRepository.create(form);
        showSuccess('تم إضافة المورد بنجاح');
      }

      setOpen(false);
      await load();
    } catch (error) {
      logger.error('[SuppliersTab] Error saving supplier', error);
      if (error.type === 'VALIDATION_ERROR') {
        showError(error.message);
        if (error.details?.errors) {
          setErrors(error.details.errors);
        }
      } else if (error.type === 'BUSINESS_LOGIC_ERROR') {
        showError(error.message);
      } else {
        showError('فشل في حفظ بيانات المورد');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = () => {
    openConfirm(editingId ? 'update' : 'save', form, handleActualSave);
  };

  const handleOpenStatement = async (supplier) => {
    setSelectedSupplier(supplier);
    const today = new Date().toISOString().split('T')[0];
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0];
    setFromDate(firstDayOfMonth);
    setToDate(today);
    await loadStatement(supplier.id, firstDayOfMonth, today);
    setOpenStatementDialog(true);
  };

  const loadStatement = async (supplierId, from, to) => {
    try {
      const payments = await paymentsRepository.findBySupplier(supplierId);
      const statementData = payments
        .filter((p) => {
          const date = new Date(p.payment_date);
          const start = from ? new Date(from) : new Date(0);
          const end = to ? new Date(to) : new Date();
          return date >= start && date <= end;
        })
        .map((p) => ({
          id: p.id,
          transaction_date: p.payment_date,
          transaction_type: p.payment_type === 'outgoing' ? 'payment' : 'purchase',
          notes: p.notes || '',
          amount: p.amount,
          balance_after: 0,
          reference_id: p.reference_id || null,
        }));
      setStatement(statementData);
    } catch (error) {
      logger.error('[SuppliersTab] Error loading statement', error);
      setStatement([]);
    }
  };

  const handleFilterStatement = async () => {
    if (selectedSupplier) {
      await loadStatement(selectedSupplier.id, fromDate, toDate);
    }
  };

  const handleOpenPayment = (supplier) => {
    setSelectedSupplier(supplier);
    setPaymentData({
      amount: '',
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: paymentMethods[0]?.name || 'نقدي',
      reference_number: '',
      notes: '',
    });
    setPaymentErrors({});
    setOpenPaymentDialog(true);
  };

  const validatePayment = () => {
    const newErrors = {};
    const amount = parseFloat(paymentData.amount);

    if (!amount || amount <= 0) {
      newErrors.amount = 'المبلغ يجب أن يكون أكبر من صفر';
    }

    if (!paymentData.payment_date) {
      newErrors.payment_date = 'تاريخ الدفع مطلوب';
    }

    if (!paymentData.payment_method) {
      newErrors.payment_method = 'طريقة الدفع مطلوبة';
    }

    setPaymentErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleActualSavePayment = async () => {
    if (!validatePayment()) {
      closeConfirm();
      return;
    }

    setLoading(true);
    try {
      logger.info('[SuppliersTab] Recording payment', {
        supplierId: selectedSupplier.id,
        amount: paymentData.amount,
      });

      const amount = parseFloat(paymentData.amount);

      // Create payment record
      await paymentsRepository.create({
        supplier_id: selectedSupplier.id,
        amount: -amount,
        payment_type: 'outgoing',
        payment_method: paymentData.payment_method,
        payment_date: paymentData.payment_date,
        reference_number: paymentData.reference_number || null,
        notes: paymentData.notes || null,
      });

      // Update supplier balance
      await suppliersRepository.updateBalance(selectedSupplier.id, amount, 'subtract');

      // Get updated balance
      const updatedSupplier = await suppliersRepository.findById(selectedSupplier.id);

      showSuccess(
        `تم تسجيل الدفعة بنجاح. الرصيد الجديد: ${fmt(updatedSupplier.balance)} ${baseCurrencyInfo.symbol}`
      );
      setOpenPaymentDialog(false);
      await load();
    } catch (error) {
      logger.error('[SuppliersTab] Error recording payment', error);
      showError('فشل في تسجيل الدفعة');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = () => {
    openConfirm('payment', paymentData, handleActualSavePayment);
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPaymentData({ ...paymentData, [name]: value });
    if (paymentErrors[name]) {
      setPaymentErrors({ ...paymentErrors, [name]: null });
    }
  };

  const handleViewBatch = async (batchId) => {
    try {
      const batch = await batchesRepository.getBatchWithDetails(batchId);
      if (batch) {
        setSelectedBatch(batch);
        setOpenBatchDialog(true);
      } else {
        showError('لم يتم العثور على الدفعة');
      }
    } catch (error) {
      logger.error('[SuppliersTab] Error loading batch', error);
      showError('فشل في تحميل تفاصيل الدفعة');
    }
  };

  const getBalanceColor = (balance) => {
    if (balance > 0) return 'error'; // We owe supplier
    if (balance < 0) return 'success'; // Supplier owes us
    return 'default';
  };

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
          إدارة الموردين
        </Typography>
        <Typography variant="body1" color="text.secondary" fontSize="1.0625rem">
          إدارة بيانات الموردين والحسابات الجارية
        </Typography>
      </Box>

      <Tabs value={currentTab} onChange={(e, v) => setCurrentTab(v)} sx={{ mb: 3 }}>
        <Tab
          icon={<BusinessIcon />}
          iconPosition="start"
          label={<Typography fontSize="1rem" fontWeight={600}>قائمة الموردين</Typography>}
        />
        <Tab
          icon={<AccountBalanceIcon />}
          iconPosition="start"
          label={<Typography fontSize="1rem" fontWeight={600}>ملخص الحسابات</Typography>}
        />
      </Tabs>

      <TabPanel value={currentTab} index={0}>
        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="ابحث بالاسم، الهاتف، الشركة..."
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6} sx={{ textAlign: 'left' }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={openCreate}
                  sx={{ fontWeight: 700 }}
                >
                  مورد جديد
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell>
                  <Typography fontWeight={700} fontSize="1rem">
                    الاسم
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={700} fontSize="1rem">
                    الشركة
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={700} fontSize="1rem">
                    الهاتف
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography fontWeight={700} fontSize="1rem">
                    الرصيد
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography fontWeight={700} fontSize="1rem">
                    إجراءات
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary" py={3} fontSize="1rem">
                      لا توجد بيانات
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((s) => (
                  <TableRow key={s.id} hover>
                    <TableCell>
                      <Typography fontWeight={600} fontSize="0.9375rem">
                        {s.name}
                      </Typography>
                      {s.email && (
                        <Typography variant="caption" color="text.secondary" fontSize="0.8125rem">
                          {s.email}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography fontSize="0.9375rem">
                        {safeCompanyName(s.company_name) || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontSize="0.9375rem">
                        {s.phone || '—'}
                        {s.phone2 ? ` / ${s.phone2}` : ''}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${fmt(s.balance || 0)} ${baseCurrencyInfo.symbol}`}
                        color={getBalanceColor(s.balance || 0)}
                        size="small"
                        sx={{ fontWeight: 700, fontSize: '0.875rem' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="كشف حساب">
                        <IconButton size="small" color="primary" onClick={() => handleOpenStatement(s)}>
                          <ReceiptIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="تسديد دفعة">
                        <IconButton size="small" color="success" onClick={() => handleOpenPayment(s)}>
                          <PaymentIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="تعديل">
                        <IconButton size="small" onClick={() => openEdit(s)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={currentTab} index={1}>
        <Grid container spacing={3}>
          {filtered.map((supplier) => (
            <Grid item xs={12} md={6} lg={4} key={supplier.id}>
              <Card sx={{ borderRadius: 3, height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {supplier.name}
                  </Typography>
                  {supplier.company_name && (
                    <Typography variant="body2" color="text.secondary" gutterBottom fontSize="0.9375rem">
                      {safeCompanyName(supplier.company_name)}
                    </Typography>
                  )}

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                      الرصيد الحالي:
                    </Typography>
                    <Chip
                      label={`${fmt(supplier.balance || 0)} ${baseCurrencyInfo.symbol}`}
                      color={getBalanceColor(supplier.balance || 0)}
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>

                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Button
                        fullWidth
                        size="medium"
                        variant="outlined"
                        startIcon={<ReceiptIcon />}
                        onClick={() => handleOpenStatement(supplier)}
                      >
                        كشف حساب
                      </Button>
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        fullWidth
                        size="medium"
                        variant="contained"
                        color="success"
                        startIcon={<PaymentIcon />}
                        onClick={() => handleOpenPayment(supplier)}
                      >
                        تسديد
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* Dialog: Create / Edit */}
      <UnifiedFormDialog
        open={open}
        onClose={closeDialog}
        onSubmit={handleFormSubmit}
        title={editingId ? 'تعديل بيانات المورد' : 'إضافة مورد جديد'}
        subtitle="أدخل البيانات المطلوبة أدناه"
        submitText={editingId ? 'تحديث' : 'حفظ'}
        loading={loading}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="اسم المورد"
              value={form.name}
              onChange={handleChange}
              name="name"
              required
              error={errors.name}
              autoFocus
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="اسم الشركة"
              value={form.company_name}
              onChange={handleChange}
              name="company_name"
              helperText="اختياري - للشركات فقط"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="رقم الهاتف"
              value={form.phone}
              onChange={handleChange}
              name="phone"
              type="tel"
              required
              error={errors.phone}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="رقم الهاتف الثاني"
              value={form.phone2}
              onChange={handleChange}
              name="phone2"
              type="tel"
              helperText="اختياري"
            />
          </Grid>

          <Grid item xs={12}>
            <UnifiedFormField
              label="العنوان"
              value={form.address}
              onChange={handleChange}
              name="address"
              multiline
              rows={2}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="البريد الإلكتروني"
              value={form.email}
              onChange={handleChange}
              name="email"
              type="email"
              error={errors.email}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="الرقم الضريبي"
              value={form.tax_number}
              onChange={handleChange}
              name="tax_number"
              helperText="اختياري - للشركات المسجلة"
            />
          </Grid>

          <Grid item xs={12}>
            <UnifiedFormField
              label="ملاحظات"
              value={form.notes}
              onChange={handleChange}
              name="notes"
              multiline
              rows={3}
            />
          </Grid>
        </Grid>
      </UnifiedFormDialog>

      {/* Dialog: Payment */}
      <UnifiedFormDialog
        open={openPaymentDialog}
        onClose={() => setOpenPaymentDialog(false)}
        onSubmit={handlePaymentSubmit}
        title="تسجيل دفعة جديدة"
        subtitle={`للمورد: ${selectedSupplier?.name}`}
        submitText="تسجيل الدفعة"
        loading={loading}
      >
        <Alert severity="info" sx={{ mb: 3, fontSize: '1rem' }}>
          الرصيد الحالي:{' '}
          <strong>
            {fmt(selectedSupplier?.balance || 0)} {baseCurrencyInfo.symbol}
          </strong>
        </Alert>

        <UnifiedFormField
          label="المبلغ المدفوع"
          value={paymentData.amount}
          onChange={handlePaymentChange}
          name="amount"
          type="number"
          required
          error={paymentErrors.amount}
          helperText={`الرصيد الحالي: ${fmt(selectedSupplier?.balance || 0)} ${baseCurrencyInfo.symbol}`}
          inputProps={{ step: 0.01, min: 0.01 }}
          InputProps={{
            endAdornment: <InputAdornment position="end">{baseCurrencyInfo.symbol}</InputAdornment>,
          }}
        />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="تاريخ الدفع"
              value={paymentData.payment_date}
              onChange={handlePaymentChange}
              name="payment_date"
              type="date"
              required
              error={paymentErrors.payment_date}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="طريقة الدفع"
              value={paymentData.payment_method}
              onChange={handlePaymentChange}
              name="payment_method"
              select
              required
              error={paymentErrors.payment_method}
            >
              {paymentMethods.map((method) => (
                <MenuItem key={method.id} value={method.name}>
                  {method.name}
                </MenuItem>
              ))}
            </UnifiedFormField>
          </Grid>
        </Grid>

        <UnifiedFormField
          label="رقم المرجع"
          value={paymentData.reference_number}
          onChange={handlePaymentChange}
          name="reference_number"
          helperText="اختياري - رقم الشيك، رقم التحويل، إلخ"
        />

        <UnifiedFormField
          label="ملاحظات"
          value={paymentData.notes}
          onChange={handlePaymentChange}
          name="notes"
          multiline
          rows={2}
        />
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
            ? `تسجيل دفعة بمبلغ ${fmt(paymentData.amount)} ${baseCurrencyInfo.symbol}؟`
            : confirmationMessages[confirmDialog.type]?.message
        }
        loading={loading}
      />

      {/* Dialog: Statement */}
      <UnifiedFormDialog
        open={openStatementDialog}
        onClose={() => setOpenStatementDialog(false)}
        onSubmit={() => setOpenStatementDialog(false)}
        title={`كشف حساب - ${selectedSupplier?.name}`}
        submitText="إغلاق"
        cancelText={null}
        maxWidth="lg"
      >
        <Box sx={{ mb: 3 }}>
          <Chip
            label={`الرصيد: ${fmt(selectedSupplier?.balance || 0)} ${baseCurrencyInfo.symbol}`}
            color={getBalanceColor(selectedSupplier?.balance || 0)}
            sx={{ fontWeight: 700 }}
          />
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              type="date"
              label="من تاريخ"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              type="date"
              label="إلى تاريخ"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Button fullWidth variant="contained" size="large" onClick={handleFilterStatement}>
              تطبيق الفلتر
            </Button>
          </Grid>
        </Grid>

        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell>
                  <Typography fontWeight={700} fontSize="1rem">
                    التاريخ
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={700} fontSize="1rem">
                    النوع
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={700} fontSize="1rem">
                    الملاحظات
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography fontWeight={700} fontSize="1rem">
                    المبلغ
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography fontWeight={700} fontSize="1rem">
                    إجراءات
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {statement.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary" py={2} fontSize="1rem">
                      لا توجد حركات
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                statement.map((trans) => (
                  <TableRow key={trans.id} hover>
                    <TableCell>
                      <Typography fontSize="0.9375rem">{trans.transaction_date}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={trans.transaction_type === 'purchase' ? 'مشتريات' : 'دفعة'}
                        color={trans.transaction_type === 'purchase' ? 'primary' : 'success'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography fontSize="0.9375rem">{safeNotes(trans.notes) || '---'}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        color={trans.amount > 0 ? 'error.main' : 'success.main'}
                        fontWeight={600}
                        fontSize="0.9375rem"
                      >
                        {trans.amount > 0 ? '+' : ''}
                        {fmt(trans.amount)} {baseCurrencyInfo.symbol}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {trans.transaction_type === 'purchase' && trans.reference_id && (
                        <Tooltip title="عرض تفاصيل الدفعة">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleViewBatch(trans.reference_id)}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </UnifiedFormDialog>

      {/* Dialog: Batch Details */}
      <UnifiedFormDialog
        open={openBatchDialog}
        onClose={() => setOpenBatchDialog(false)}
        onSubmit={() => setOpenBatchDialog(false)}
        title={`تفاصيل الدفعة ${selectedBatch ? `#${selectedBatch.id}` : ''}`}
        submitText="إغلاق"
        cancelText={null}
        maxWidth="md"
      >
        {selectedBatch && (
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                نوع المعدن:
              </Typography>
              <Typography variant="body1" fontWeight={600} fontSize="1.0625rem">
                {selectedBatch.metal_type?.name || 'غير محدد'}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                التاريخ:
              </Typography>
              <Typography variant="body1" fontWeight={600} fontSize="1.0625rem">
                {selectedBatch.purchase_date}
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                الوزن الكلي:
              </Typography>
              <Typography variant="body1" fontWeight={600} fontSize="1.0625rem">
                {selectedBatch.total_weight} كغ
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                السعر الكلي:
              </Typography>
              <Typography variant="body1" fontWeight={600} fontSize="1.0625rem">
                {fmt(selectedBatch.total_price)} {baseCurrencyInfo.symbol}
              </Typography>
            </Grid>

            {selectedBatch.notes && (
              <>
                <Grid item xs={12}>
                  <Divider />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">
                    ملاحظات:
                  </Typography>
                  <Typography variant="body1" fontSize="1rem">
                    {safeNotes(selectedBatch.notes)}
                  </Typography>
                </Grid>
              </>
            )}
          </Grid>
        )}
      </UnifiedFormDialog>
    </Box>
  );
}
