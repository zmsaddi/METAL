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
    if (!customerData.name.trim()) errors.name = 'Name is required';
    if (!customerData.phone1.trim()) errors.phone1 = 'Primary phone is required';
    if (
      customerData.email &&
      !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(customerData.email.trim())
    ) {
      errors.email = 'Invalid email address';
    }
    setCustomerErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePayment = () => {
    const errors = {};
    const amount = Number(paymentData.amount);
    if (!Number.isFinite(amount) || amount <= 0) errors.amount = 'Enter a valid amount';
    if (!paymentData.payment_date) errors.payment_date = 'Payment date is required';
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
        setSuccessMessage(selectedCustomer ? 'Customer updated' : 'Customer added');
        setOpenCustomerDialog(false);
        setSelectedCustomer(null);
        setCustomerData(emptyCustomer);
        loadData();
      } else {
        setErrorMessage(result.error ?? 'Failed to save customer');
      }
    } catch (error) {
      setErrorMessage(error.message ?? 'Unexpected error');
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
          `Payment recorded. New balance: ${fmt(result.balance)} ${baseCurrencyInfo.symbol}`,
        );
        setOpenPaymentDialog(false);
        setPaymentData(emptyPayment);
        loadData();
      } else {
        setErrorMessage(result.error ?? 'Failed to record payment');
      }
    } catch (error) {
      setErrorMessage(error.message ?? 'Unexpected error');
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
          Customers
        </Typography>
        <Typography color="text.secondary">
          Manage customer records, balances, and statements.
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
        <Tab icon={<ReceiptIcon />} iconPosition="start" label="Customer List" />
        <Tab icon={<AccountBalanceIcon />} iconPosition="start" label="Balances" />
      </Tabs>

      <TabPanel value={tab} index={0}>
        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search..."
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
              <Grid item xs={12} md={6} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenCustomerDialog()}
                  sx={{ fontWeight: 700 }}
                >
                  Add Customer
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell align="center">Balance</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary">No customers found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) =>
                  <TableRow key={customer.id} hover>
                    <TableCell>{customer.name}</TableCell>
                    <TableCell>{safeCompanyName(customer.company_name) || '—'}</TableCell>
                    <TableCell>{customer.phone1 || '—'}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${fmt(customer.balance)} ${baseCurrencyInfo.symbol}`}
                        color={balanceChipColor(customer.balance)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Statement">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenStatement(customer)}
                        >
                          <ReceiptIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Add payment">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleOpenPaymentDialog(customer)}
                        >
                          <PaymentIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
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
                    <Typography color="text.secondary">Current balance</Typography>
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
                        variant="outlined"
                        startIcon={<ReceiptIcon />}
                        onClick={() => handleOpenStatement(customer)}
                      >
                        Statement
                      </Button>
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        fullWidth
                        variant="contained"
                        color="success"
                        startIcon={<PaymentIcon />}
                        onClick={() => handleOpenPaymentDialog(customer)}
                      >
                        Payment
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
        title={selectedCustomer ? 'Edit customer' : 'Add customer'}
        submitText={selectedCustomer ? 'Update' : 'Save'}
        loading={loading}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="Full name"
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
              label="Company"
              value={customerData.company_name}
              onChange={handleCustomerChange}
              name="company_name"
            />
          </Grid>
          <Grid item xs={12} md={6}>
          <UnifiedFormField
            label="Primary phone"
            value={customerData.phone1}
            onChange={handleCustomerChange}
            name="phone1"
            required
            error={customerErrors.phone1}
          />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="Secondary phone"
              value={customerData.phone2}
              onChange={handleCustomerChange}
              name="phone2"
            />
          </Grid>
          <Grid item xs={12}>
            <UnifiedFormField
              label="Address"
              value={customerData.address}
              onChange={handleCustomerChange}
              name="address"
              multiline
              rows={2}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="Email"
              value={customerData.email}
              onChange={handleCustomerChange}
              name="email"
              type="email"
              error={customerErrors.email}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="Tax number"
              value={customerData.tax_number}
              onChange={handleCustomerChange}
              name="tax_number"
              helperText="Optional"
            />
          </Grid>
          <Grid item xs={12}>
            <UnifiedFormField
              label="Notes"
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
        title="Record payment"
        subtitle={selectedCustomer ? `Customer: ${selectedCustomer.name}` : ''}
        submitText="Save payment"
        loading={loading}
      >
        <Alert severity="info" sx={{ mb: 3 }}>
          Current balance:{' '}
          <strong>
            {fmt(selectedCustomer?.balance ?? 0)} {baseCurrencyInfo.symbol}
          </strong>
        </Alert>

        <UnifiedFormField
          label="Amount"
          value={paymentData.amount}
          onChange={handlePaymentChange}
          name="amount"
          type="number"
          required
          error={paymentErrors.amount}
          helperText={`Balance: ${fmt(selectedCustomer?.balance ?? 0)} ${baseCurrencyInfo.symbol}`}
          inputProps={{ step: 0.01, min: 0.01 }}
          InputProps={{
            endAdornment: <InputAdornment position="end">{baseCurrencyInfo.symbol}</InputAdornment>,
          }}
        />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <UnifiedFormField
              label="Payment date"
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
              label="Payment method"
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
          label="Notes"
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
          title={`Statement - ${selectedCustomer.name}`}
          submitText="Close"
          cancelText=""
          maxWidth="lg"
        >
          <Chip
            label={`Balance: ${fmt(selectedCustomer.balance)} ${baseCurrencyInfo.symbol}`}
            color={balanceChipColor(selectedCustomer.balance)}
            sx={{ fontWeight: 700, mb: 3 }}
          />

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="From"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="To"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button fullWidth variant="contained" onClick={handleFilterStatement}>
                Apply filter
              </Button>
            </Grid>
          </Grid>

          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Notes</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right">Balance</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {statementRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary">No entries</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  statementRows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{row.transaction_date}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.transaction_type === 'sale' ? 'Sale' : 'Payment'}
                          color={row.transaction_type === 'sale' ? 'primary' : 'success'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {row.transaction_type === 'sale' && row.invoice_number
                          ? `Invoice ${row.invoice_number}`
                          : safeNotes(row.notes) || '--'}
                      </TableCell>
                      <TableCell align="right">
                        {row.amount > 0 ? '+' : ''}
                        {fmt(row.amount)} {baseCurrencyInfo.symbol}
                      </TableCell>
                      <TableCell align="right">
                        {fmt(row.balance_after)} {baseCurrencyInfo.symbol}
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
