import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  TextField,
  Button,
  Chip,
  CircularProgress,
  Tooltip
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { getPrimaryCurrency, getSecondaryCurrency, updateCurrency } from '@services/database';
import logger from '@services/logger';

export default function ExchangeRateCard() {
  const [primary, setPrimary] = useState(null);
  const [secondary, setSecondary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [newRate, setNewRate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCurrencies();
  }, []);

  const loadCurrencies = async () => {
    try {
      setLoading(true);
      const [primaryCurrency, secondaryCurrency] = await Promise.all([
        getPrimaryCurrency(),
        getSecondaryCurrency()
      ]);

      setPrimary(primaryCurrency);
      setSecondary(secondaryCurrency);
      if (secondaryCurrency) {
        setNewRate(secondaryCurrency.exchangeRate.toString());
      }
    } catch (err) {
      logger.error('Load currencies error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
    setError('');
  };

  const handleCancel = () => {
    setEditing(false);
    setNewRate(secondary?.exchangeRate.toString() || '');
    setError('');
  };

  const handleSave = async () => {
    try {
      const rate = parseFloat(newRate);

      if (isNaN(rate) || rate <= 0) {
        setError('يجب إدخال سعر صرف صحيح');
        return;
      }

      setSaving(true);
      setError('');

      const result = await updateCurrency(secondary.id, {
        ...secondary,
        exchange_rate: rate
      });

      if (result.success) {
        await loadCurrencies();
        setEditing(false);
      } else {
        setError(result.error || 'فشل في تحديث سعر الصرف');
      }
    } catch (err) {
      logger.error('Save exchange rate error:', err);
      setError('حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const calculateConversion = (amount, fromPrimary = true) => {
    if (!secondary) return 0;

    if (fromPrimary) {
      // Primary to Secondary: amount / exchange_rate
      return amount / secondary.exchangeRate;
    } else {
      // Secondary to Primary: amount * exchange_rate
      return amount * secondary.exchangeRate;
    }
  };

  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <CircularProgress />
        </CardContent>
      </Card>
    );
  }

  if (!secondary) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <TrendingUpIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              لا توجد عملة ثانوية مفعلة
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
              يمكنك تفعيل عملة ثانوية من الإعدادات
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SwapHorizIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              سعر الصرف
            </Typography>
          </Box>
          {!editing && (
            <Tooltip title="تعديل سعر الصرف">
              <IconButton size="small" onClick={handleEdit} color="primary">
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Currency Info */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                العملة الأساسية:
              </Typography>
              <Chip
                label={`${primary.code} (${primary.symbol})`}
                color="primary"
                size="small"
              />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                العملة الثانوية:
              </Typography>
              <Chip
                label={`${secondary.code} (${secondary.symbol})`}
                color="secondary"
                size="small"
              />
            </Box>
          </Box>
        </Box>

        {/* Exchange Rate Input/Display */}
        <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          {editing ? (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                سعر الصرف الجديد:
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                error={!!error}
                helperText={error || `1 ${secondary.code} = ؟ ${primary.code}`}
                inputProps={{ step: '0.01', min: '0' }}
                autoFocus
              />
              <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
                  onClick={handleSave}
                  disabled={saving}
                  fullWidth
                >
                  حفظ
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<CloseIcon />}
                  onClick={handleCancel}
                  disabled={saving}
                  fullWidth
                >
                  إلغاء
                </Button>
              </Box>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                سعر الصرف الحالي
              </Typography>
              <Typography variant="h4" fontWeight={700} color="primary">
                {secondary.exchangeRate.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 4
                })}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                1 {secondary.code} = {secondary.exchangeRate} {primary.code}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Quick Conversion Examples */}
        {!editing && (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
              أمثلة سريعة:
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  1,000 {primary.code} =
                </Typography>
                <Typography variant="caption" fontWeight={600}>
                  {calculateConversion(1000, true).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })} {secondary.symbol}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  1,000 {secondary.code} =
                </Typography>
                <Typography variant="caption" fontWeight={600}>
                  {calculateConversion(1000, false).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })} {primary.symbol}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
