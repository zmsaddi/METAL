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
  IconButton,
  Alert,
  Chip,
  Paper,
  Tabs,
  Tab,
  InputAdornment,
  Tooltip,
  MenuItem,
  Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

import UnifiedFormField from '@shared/components/common/forms/UnifiedFormField';
import UnifiedFormDialog from '@shared/components/common/forms/UnifiedFormDialog';
import UnifiedConfirmDialog from '@shared/components/common/dialogs/UnifiedConfirmDialog';
import { confirmationMessages } from '@shared/theme/designSystem';
import {
  getCustomers,
  addCustomer,
  updateCustomer,
  getCustomerBalance,
  getCustomerStatement,
  settleCustomerPayment,
  getPaymentMethodsForUI,
  getBaseCurrencyInfo,
} from '@services/database';
import { safeCompanyName, safeNotes } from '@shared/utils/displayHelpers';

const fmt = (value) =>
  Number(value ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

function TabPanel({ children, value, index }) {
  return value === index ? <Box sx={{ py: 2 }}>{children}</Box> : null;
}

const emptyCustomer = {
  name: '',
  company_name: '',
  phone1: '',
  phone2: '',
  address: '',
  email: '',
  tax_number: '',
  notes: '',
};

const emptyPayment = {
  amount: '',
  payment_date: new Date().toISOString().split('T')[0],
  payment_method: '',
  notes: '',
};

export default function CustomersTab() {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [tab, setTab] = useState(0);

  const [openCustomerDialog, setOpenCustomerDialog] = useState(false);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [openStatementDialog, setOpenStatementDialog] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [statementRows, setStatementRows] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [customerData, setCustomerData] = useState(emptyCustomer);
  const [customerErrors, setCustomerErrors] = useState({});

  const [paymentData, setPaymentData] = useState(emptyPayment);
  const [paymentErrors, setPaymentErrors] = useState({});

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: 'save',
    action: null,
  });

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [paymentMethods, setPaymentMethods] = useState([]);
  const activePaymentMethods = useMemo(
    () => paymentMethods.filter((method) => method.is_active),
    [paymentMethods],
  );

  const [baseCurrencyInfo, setBaseCurrencyInfo] = useState({ code: 'USD', symbol: '$' });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCustomers(customers);
      return;
    }
    const term = searchTerm.trim().toLowerCase();
    setFilteredCustomers(
      customers.filter(
        (customer) =>
          (customer.name || '').toLowerCase().includes(term) ||
          (customer.company_name || '').toLowerCase().includes(term) ||
          (customer.phone1 || '').toLowerCase().includes(term),
      ),
    );
  }, [searchTerm, customers]);

  const loadData = () => {
    const list = getCustomers();
    const enriched = list.map((customer) => ({
      ...customer,
      balance: getCustomerBalance(customer.id),
    }));
    setCustomers(enriched);
    setFilteredCustomers(enriched);
    setPaymentMethods(getPaymentMethodsForUI(true));
    setBaseCurrencyInfo(getBaseCurrencyInfo());
  };

  const openConfirm = (type, action) => {
    setConfirmDialog({ open: true, type, action });
  };

  const closeConfirm = () => setConfirmDialog((dialog) => ({ ...dialog, open: false }));

  const handleCustomerChange = (event) => {
    const { name, value } = event.target;
    setCustomerData((prev) => ({ ...prev, [name]: value }));
    if (customerErrors[name]) {
      setCustomerErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handlePaymentChange = (event) => {
    const { name, value } = event.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
    if (paymentErrors[name]) {
      setPaymentErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateCustomer = () => {
    const errors = {};
    if (!customerData.name.trim()) errors.name = 'اسم العميل مطلوب';
    if (!customerData.phone1.trim()) errors.phone1 = 'رقم الهاتف الأول مطلوب';
    if (
      customerData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerData.email.trim())
    ) {
      errors.email = 'البريد الإلكتروني غير صحيح';
    }
    setCustomerErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePayment = () => {
    const errors = {};
    const amount = Number(paymentData.amount);
    if (!Number.isFinite(amount) || amount <= 0) errors.amount = 'المبلغ يجب أن يكون أكبر من صفر';
    if (!paymentData.payment_date) errors.payment_date = 'تاريخ الدفع مطلوب';
    setPaymentErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveCustomer = () => {
    if (!validateCustomer()) return;
    setLoading(true);
    try {
      const result = selectedCustomer
        ? updateCustomer(selectedCustomer.id, customerData)
        : addCustomer(customerData);
      if (result.success) {
        setSuccessMessage(selectedCustomer ? '✓ تم تحديث العميل بنجاح' : '✓ تم إضافة العميل بنجاح');
        setOpenCustomerDialog(false);
        setSelectedCustomer(null);
        setCustomerData(emptyCustomer);
        loadData();
      } else {
        setErrorMessage(result.error ?? 'فشل حفظ العميل');
      }
    } catch (error) {
      setErrorMessage(error.message ?? 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePayment = () => {
    if (!selectedCustomer || !validatePayment()) return;
    setLoading(true);
    try {
      const result = settleCustomerPayment(
        selectedCustomer.id,
        Number(paymentData.amount),
        paymentData.payment_date,
        paymentData.payment_method || activePaymentMethods[0]?.name || 'Cash',
        paymentData.notes,
      );
      if (result.success) {
        setSuccessMessage(
          `✓ تم تسجيل الدفعة بنجاح. الرصيد الجديد: ${fmt(result.balance)} ${baseCurrencyInfo.symbol}`,
        );
        setOpenPaymentDialog(false);
        setPaymentData(emptyPayment);
        loadData();
      } else {
        setErrorMessage(result.error ?? 'فشل تسجيل الدفعة');
      }
    } catch (error) {
      setErrorMessage(error.message ?? 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCustomerDialog = (customer = null) => {
    setSuccessMessage('');
    setErrorMessage('');
    setCustomerErrors({});
    if (customer) {
      setCustomerData({
        name: customer.name || '',
        company_name: customer.company_name || '',
        phone1: customer.phone1 || '',
        phone2: customer.phone2 || '',
        address: customer.address || '',
        email: customer.email || '',
        tax_number: customer.tax_number || '',
        notes: customer.notes || '',
      });
    } else {
      setCustomerData(emptyCustomer);
    }
    setSelectedCustomer(customer);
    setOpenCustomerDialog(true);
  };

  const handleOpenPaymentDialog = (customer) => {
    setSuccessMessage('');
    setErrorMessage('');
    setPaymentErrors({});
    setSelectedCustomer(customer);
    setPaymentData({
      amount: '',
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: activePaymentMethods[0]?.name || '',
      notes: '',
    });
    setOpenPaymentDialog(true);
  };

  const handleOpenStatement = (customer) => {
    const today = new Date().toISOString().split('T')[0];
    const first = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0];

    setSelectedCustomer(customer);
    setFromDate(first);
    setToDate(today);
    setStatementRows(getCustomerStatement(customer.id, first, today));
    setOpenStatementDialog(true);
  };

  const handleFilterStatement = () => {
    if (!selectedCustomer) return;
    setStatementRows(getCustomerStatement(selectedCustomer.id, fromDate || null, toDate || null));
  };

  const balanceChipColor = (balance) => {
    if (balance > 0) return 'error';
    if (balance < 0) return 'success';
    return 'default';
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          إدارة العملاء
        </Typography>
        <Typography color="text.secondary" fontSize="1.0625rem">
          إدارة بيانات العملاء والحسابات الجارية وكشوف الحساب
        </Typography>
      </Box>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      )}

      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 3 }}>
        <Tab
          icon={<PersonIcon />}
          iconPosition="start"
          label={<Typography fontSize="1rem" fontWeight={600}>قائمة العملاء</Typography>}
        />
        <Tab
          icon={<AccountBalanceIcon />}
          iconPosition="start"
          label={<Typography fontSize="1rem" fontWeight={600}>ملخص الحسابات</Typography>}
        />
      </Tabs>

      <TabPanel value={tab} index={0}>
        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="ابحث بالاسم، الهاتف، الشركة..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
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
                  onClick={() => handleOpenCustomerDialog()}
                  sx={{ fontWeight: 700 }}
                >
                  عميل جديد
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><Typography fontWeight={700} fontSize="1rem">الاسم</Typography></TableCell>
                <TableCell><Typography fontWeight={700} fontSize="1rem">الشركة</Typography></TableCell>
                <TableCell><Typography fontWeight={700} fontSize="1rem">الهاتف</Typography></TableCell>
                <TableCell align="center"><Typography fontWeight={700} fontSize="1rem">الرصيد</Typography></TableCell>
                <TableCell align="center"><Typography fontWeight={700} fontSize="1rem">إجراءات</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary" py={3} fontSize="1rem">لا توجد بيانات</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) =>
                  <TableRow key={customer.id} hover>
                    <TableCell>
                      <Typography fontWeight={600} fontSize="0.9375rem">{customer.name}</Typography>
                      {customer.email && (
                        <Typography variant="caption" color="text.secondary" fontSize="0.8125rem">{customer.email}</Typography>
                      )}
                    </TableCell>
                    <TableCell><Typography fontSize="0.9375rem">{safeCompanyName(customer.company_name) || '—'}</Typography></TableCell>
                    <TableCell><Typography fontSize="0.9375rem">{customer.phone1 || '—'}</Typography></TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${fmt(customer.balance)} ${baseCurrencyInfo.symbol}`}
                        color={balanceChipColor(customer.balance)}
                        size="small"
                        sx={{ fontWeight: 700, fontSize: '0.875rem' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="كشف حساب">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenStatement(customer)}
                        >
                          <ReceiptIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="تسجيل دفعة">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleOpenPaymentDialog(customer)}
                        >
                          <PaymentIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="تعديل">
                        <IconButton size="small" onClick={() => handleOpenCustomerDialog(customer)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>,
                )
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tab} index={1}>
        <Grid container spacing={3}>
          {filteredCustomers.map((customer) =>
            <Grid item xs={12} md={6} lg={4} key={customer.id}>
              <Card sx={{ borderRadius: 3, height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {customer.name}
                  </Typography>
                  {customer.company_name && (
                    <Typography color="text.secondary" gutterBottom>
                      {safeCompanyName(customer.company_name)}
                    </Typography>
                  )}
                  <Divider sx={{ my: 2 }} />
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" fontSize="0.9375rem">الرصيد الحالي:</Typography>
                    <Chip
                      label={`${fmt(customer.balance)} ${baseCurrencyInfo.symbol}`}
                      color={balanceChipColor(customer.balance)}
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
                        onClick={() => handleOpenStatement(customer)}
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
                        onClick={() => handleOpenPaymentDialog(customer)}
                      >
                        تسديد
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>,
          )}
        </Grid>
      </TabPanel>

      <UnifiedFormDialog
        open={openCustomerDialog}
        onClose={() => {
          setOpenCustomerDialog(false);
          setSelectedCustomer(null);
          setCustomerData(emptyCustomer);
        }}
        onSubmit={() => openConfirm(selectedCustomer ? 'update' : 'save', handleSaveCustomer)}
        title={selectedCustomer ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}
        subtitle="أدخل البيانات المطلوبة أدناه"
        submitText={selectedCustomer ? 'تحديث' : 'حفظ'}
        loading={loading}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="اسم العميل"
              value={customerData.name}
              onChange={handleCustomerChange}
              name="name"
              required
              error={customerErrors.name}
              autoFocus
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="اسم الشركة"
              value={customerData.company_name}
              onChange={handleCustomerChange}
              name="company_name"
              helperText="اختياري - للشركات فقط"
            />
          </Grid>
          <Grid item xs={12} md={6}>
          <UnifiedFormField
            label="رقم الهاتف الأول"
            value={customerData.phone1}
            onChange={handleCustomerChange}
            name="phone1"
            type="tel"
            required
            error={customerErrors.phone1}
          />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="رقم الهاتف الثاني"
              value={customerData.phone2}
              onChange={handleCustomerChange}
              name="phone2"
              type="tel"
              helperText="اختياري"
            />
          </Grid>
          <Grid item xs={12}>
            <UnifiedFormField
              label="العنوان"
              value={customerData.address}
              onChange={handleCustomerChange}
              name="address"
              multiline
              rows={2}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="البريد الإلكتروني"
              value={customerData.email}
              onChange={handleCustomerChange}
              name="email"
              type="email"
              error={customerErrors.email}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="الرقم الضريبي"
              value={customerData.tax_number}
              onChange={handleCustomerChange}
              name="tax_number"
              helperText="اختياري - للشركات المسجلة"
            />
          </Grid>
          <Grid item xs={12}>
            <UnifiedFormField
              label="ملاحظات"
              value={customerData.notes}
              onChange={handleCustomerChange}
              name="notes"
              multiline
              rows={3}
            />
          </Grid>
        </Grid>
      </UnifiedFormDialog>

      <UnifiedFormDialog
        open={openPaymentDialog}
        onClose={() => {
          setOpenPaymentDialog(false);
          setSelectedCustomer(null);
          setPaymentData(emptyPayment);
        }}
        onSubmit={() => openConfirm('payment', handleSavePayment)}
        title="تسجيل دفعة جديدة"
        subtitle={selectedCustomer ? `للعميل: ${selectedCustomer.name}` : ''}
        submitText="تسجيل الدفعة"
        loading={loading}
      >
        <Alert severity="info" sx={{ mb: 3, fontSize: '1rem' }}>
          الرصيد الحالي:{' '}
          <strong>
            {fmt(selectedCustomer?.balance ?? 0)} {baseCurrencyInfo.symbol}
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
          helperText={`الرصيد الحالي: ${fmt(selectedCustomer?.balance ?? 0)} ${baseCurrencyInfo.symbol}`}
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
            >
              {activePaymentMethods.map((method) => (
                <MenuItem key={method.id} value={method.name}>
                  {method.name}
                </MenuItem>
              ))}
            </UnifiedFormField>
          </Grid>
        </Grid>

        <UnifiedFormField
          label="ملاحظات"
          value={paymentData.notes}
          onChange={handlePaymentChange}
          name="notes"
          multiline
          rows={2}
        />
      </UnifiedFormDialog>
      <UnifiedConfirmDialog
        open={confirmDialog.open}
        onClose={closeConfirm}
        onConfirm={async () => {
          if (confirmDialog.action) {
            await confirmDialog.action();
          }
          closeConfirm();
        }}
        {...confirmationMessages[confirmDialog.type]}
        loading={loading}
      />

      {openStatementDialog && selectedCustomer && (
        <UnifiedFormDialog
          open={openStatementDialog}
          onClose={() => setOpenStatementDialog(false)}
          onSubmit={() => setOpenStatementDialog(false)}
          title={`كشف حساب - ${selectedCustomer.name}`}
          submitText="إغلاق"
          cancelText={null}
          maxWidth="lg"
        >
          <Box sx={{ mb: 3 }}>
            <Chip
              label={`الرصيد: ${fmt(selectedCustomer.balance)} ${baseCurrencyInfo.symbol}`}
              color={balanceChipColor(selectedCustomer.balance)}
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
                onChange={(event) => setFromDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="إلى تاريخ"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleFilterStatement}
              >
                تطبيق الفلتر
              </Button>
            </Grid>
          </Grid>

          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell><Typography fontWeight={700} fontSize="1rem">التاريخ</Typography></TableCell>
                  <TableCell><Typography fontWeight={700} fontSize="1rem">النوع</Typography></TableCell>
                  <TableCell><Typography fontWeight={700} fontSize="1rem">الملاحظات</Typography></TableCell>
                  <TableCell align="right"><Typography fontWeight={700} fontSize="1rem">المبلغ</Typography></TableCell>
                  <TableCell align="right"><Typography fontWeight={700} fontSize="1rem">الرصيد</Typography></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {statementRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary" py={2} fontSize="1rem">لا توجد حركات</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  statementRows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell><Typography fontSize="0.9375rem">{row.transaction_date}</Typography></TableCell>
                      <TableCell>
                        <Chip
                          label={row.transaction_type === 'sale' ? 'مبيعات' : 'دفعة'}
                          color={row.transaction_type === 'sale' ? 'primary' : 'success'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.9375rem">
                          {row.transaction_type === 'sale' && row.invoice_number
                            ? `فاتورة ${row.invoice_number}`
                            : safeNotes(row.notes) || '---'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          color={row.amount > 0 ? 'error.main' : 'success.main'}
                          fontWeight={600}
                          fontSize="0.9375rem"
                        >
                          {row.amount > 0 ? '+' : ''}
                          {fmt(row.amount)} {baseCurrencyInfo.symbol}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={600} fontSize="0.9375rem">
                          {fmt(row.balance_after)} {baseCurrencyInfo.symbol}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </UnifiedFormDialog>
      )}
    </Box>
  );
}
