// src/services/database/currencies.js
import logger from '@services/logger';
import { db } from '@data/db';
import { validators, parseDbError } from './validators.js';

/* ============================================
   CURRENCY INFO HELPERS
   ============================================ */

export async function getPrimaryCurrency() {
  try {
    const currency = await db.currencies
      .where('is_primary')
      .equals(1)
      .first();

    if (currency) {
      return {
        id: currency.id,
        code: currency.code,
        name_ar: currency.name_ar,
        name_en: currency.name_en,
        symbol: currency.symbol,
        exchangeRate: 1, // Primary currency always has rate 1
        isPrimary: true
      };
    }

    // Fallback to USD
    return { id: null, code: 'USD', symbol: '$', exchangeRate: 1, isPrimary: true };
  } catch (e) {
    logger.error('Get primary currency error:', e);
    return { id: null, code: 'USD', symbol: '$', exchangeRate: 1, isPrimary: true };
  }
}

export async function getSecondaryCurrency() {
  try {
    const currency = await db.currencies
      .where('is_primary')
      .equals(0)
      .and(c => c.is_active === 1)
      .first();

    if (currency) {
      return {
        id: currency.id,
        code: currency.code,
        name_ar: currency.name_ar,
        name_en: currency.name_en,
        symbol: currency.symbol,
        exchangeRate: currency.exchange_rate || 1,
        isPrimary: false
      };
    }

    return null;
  } catch (e) {
    logger.error('Get secondary currency error:', e);
    return null;
  }
}

export async function getBaseCurrencyInfo() {
  try {
    // Directly get the profile from database to avoid circular dependency
    const profile = await db.company_profile.get(1);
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
   CURRENCY CONVERSION
   ============================================ */

export async function convertCurrency(amount, fromCode, toCode) {
  try {
    if (fromCode === toCode) return amount;

    const primary = await getPrimaryCurrency();
    const allCurrencies = await getCurrencies(true);

    const fromCurrency = allCurrencies.find(c => c.code === fromCode);
    const toCurrency = allCurrencies.find(c => c.code === toCode);

    if (!fromCurrency || !toCurrency) {
      logger.warn(`Currency not found: from=${fromCode}, to=${toCode}`);
      return amount;
    }

    // If converting from primary to secondary or vice versa
    if (fromCode === primary.code) {
      // Primary to Secondary: amount / exchange_rate
      return amount / toCurrency.exchange_rate;
    } else if (toCode === primary.code) {
      // Secondary to Primary: amount * exchange_rate
      return amount * fromCurrency.exchange_rate;
    } else {
      // Secondary to Secondary: convert through primary
      const amountInPrimary = amount * fromCurrency.exchange_rate;
      return amountInPrimary / toCurrency.exchange_rate;
    }
  } catch (e) {
    logger.error('Currency conversion error:', e);
    return amount;
  }
}

export function formatCurrencyAmount(amount, currencyCode, decimals = 2) {
  try {
    const formatted = Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: true
    });

    return formatted;
  } catch (e) {
    logger.error('Format currency error:', e);
    return amount.toString();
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
      is_primary: row.is_primary || 0,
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

    // Get current user from auth store safely
    const { getCurrentUsername } = await import('@services/storage/storageHelper');
    const currentUser = getCurrentUsername();

    const id = await db.currencies.add({
      code: data.code.toUpperCase().trim(),
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      symbol: data.symbol || data.code,
      exchange_rate: parseFloat(data.exchange_rate) || 1,
      is_primary: 0, // New currencies are always secondary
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

    // Get current user from auth store safely
    const { getCurrentUsername } = await import('@services/storage/storageHelper');
    const currentUser = getCurrentUsername();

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

export async function setPrimaryCurrency(currencyId) {
  try {
    // Remove primary flag from all currencies
    const allCurrencies = await db.currencies.toArray();
    for (const currency of allCurrencies) {
      await db.currencies.update(currency.id, {
        is_primary: 0,
        exchange_rate: currency.id === currencyId ? 1 : currency.exchange_rate
      });
    }

    // Set the selected currency as primary with rate 1
    await db.currencies.update(currencyId, {
      is_primary: 1,
      exchange_rate: 1,
      is_active: 1
    });

    return { success: true };

  } catch (e) {
    logger.error('Set primary currency error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export default {
  getPrimaryCurrency,
  getSecondaryCurrency,
  getBaseCurrencyInfo,
  convertCurrency,
  formatCurrencyAmount,
  getCurrencies,
  addCurrency,
  updateCurrency,
  setPrimaryCurrency
};
