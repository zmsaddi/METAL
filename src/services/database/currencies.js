// src/services/database/currencies.js
import logger from '@services/logger';
import { db } from '@data/db';
import { validators, parseDbError } from './validators.js';
import { getCompanyProfile } from './profile.js';

/* ============================================
   CURRENCY INFO HELPER
   ============================================ */

export async function getBaseCurrencyInfo() {
  try {
    const profile = await getCompanyProfile();
    const baseCurrency = profile?.base_currency || 'USD';

    const currency = await db.currencies
      .where('code')
      .equals(baseCurrency)
      .first();

    if (currency) {
      return {
        code: currency.code,
        symbol: currency.symbol,
        exchangeRate: currency.exchange_rate || 1
      };
    }

    return { code: baseCurrency, symbol: '$', exchangeRate: 1 };
  } catch (e) {
    logger.error('Get base currency info error:', e);
    return { code: 'USD', symbol: '$', exchangeRate: 1 };
  }
}

/* ============================================
   CURRENCIES MANAGEMENT
   ============================================ */

export async function getCurrencies(activeOnly = false) {
  try {
    let query = db.currencies.orderBy('code');

    if (activeOnly) {
      const allCurrencies = await query.toArray();
      return allCurrencies.filter(c => c.is_active === 1);
    }

    const currencies = await query.toArray();

    return currencies.map(row => ({
      id: row.id,
      code: row.code,
      name_ar: row.name_ar,
      name_en: row.name_en,
      symbol: row.symbol,
      exchange_rate: row.exchange_rate,
      is_active: row.is_active,
      created_at: row.created_at
    }));
  } catch (e) {
    logger.error('Get currencies error:', e);
    return [];
  }
}

export async function addCurrency(data) {
  try {
    const errors = [];

    const codeError = validators.required(data.code, 'كود العملة');
    if (codeError) errors.push(codeError);

    const nameArError = validators.required(data.name_ar, 'اسم العملة بالعربي');
    if (nameArError) errors.push(nameArError);

    const rateError = validators.positiveNumber(data.exchange_rate, 'سعر الصرف');
    if (rateError) errors.push(rateError);

    if (errors.length > 0) {
      return { success: false, error: errors.join('. ') };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    const id = await db.currencies.add({
      code: data.code.toUpperCase().trim(),
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      symbol: data.symbol || data.code,
      exchange_rate: parseFloat(data.exchange_rate) || 1,
      is_active: data.is_active ? 1 : 0,
      created_by: currentUser,
      created_at: new Date().toISOString()
    });

    return { success: true, id };

  } catch (e) {
    logger.error('Add currency error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export async function updateCurrency(currencyId, data) {
  try {
    const rateError = validators.positiveNumber(data.exchange_rate, 'سعر الصرف');
    if (rateError) {
      return { success: false, error: rateError };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.currencies.update(currencyId, {
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      symbol: data.symbol || data.code,
      exchange_rate: parseFloat(data.exchange_rate) || 1,
      is_active: data.is_active ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update currency error:', e);
    return { success: false, error: parseDbError(e) };
  }
}
