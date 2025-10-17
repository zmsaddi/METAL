// src/services/database/profile.js
import logger from '@services/logger';
import { db } from '@data/db';
import { validators, parseDbError } from './validators.js';
import { withErrorHandler } from './errorHandler.js';

/* ============================================
   COMPANY PROFILE
   ============================================ */

export async function getCompanyProfile() {
  try {
    // Check if db is ready
    if (!db || !db.company_profile) {
      logger.warn('Database not ready yet');
      return null;
    }

    const profile = await db.company_profile.get(1);

    if (profile) {
      return {
        id: profile.id,
        company_name: profile.company_name,
        company_name_en: profile.company_name_en,
        address: profile.address,
        phone1: profile.phone1,
        phone2: profile.phone2,
        email: profile.email,
        tax_number: profile.tax_number,
        base_currency: profile.base_currency || 'USD',
        default_payment_method: profile.default_payment_method || 'Cash',
        logo_base64: profile.logo_base64,
        vat_rate: profile.vat_rate ?? 0,
        vat_enabled: profile.vat_enabled ?? 1,
        created_at: profile.created_at,
        updated_at: profile.updated_at
      };
    }

    return null;
  } catch (e) {
    logger.error('Get company profile error:', e);
    return null;
  }
}

export async function updateCompanyProfile(data) {
  try {
    const errors = [];

    if (!data.company_name || data.company_name.trim() === '') {
      errors.push('اسم الشركة مطلوب');
    }

    if (data.email) {
      const emailError = validators.email(data.email);
      if (emailError) errors.push(emailError);
    }

    if (data.phone1) {
      const phoneError = validators.phone(data.phone1);
      if (phoneError) errors.push(phoneError);
    }

    if (errors.length > 0) {
      return { success: false, error: errors.join('. ') };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.company_profile.update(1, {
      company_name: data.company_name,
      company_name_en: data.company_name_en || null,
      address: data.address || null,
      phone1: data.phone1 || null,
      phone2: data.phone2 || null,
      email: data.email || null,
      tax_number: data.tax_number || null,
      base_currency: data.base_currency || 'USD',
      default_payment_method: data.default_payment_method || 'Cash',
      logo_base64: data.logo_base64 || null,
      vat_rate: parseFloat(data.vat_rate) || 0,
      vat_enabled: data.vat_enabled ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update company profile error:', e);
    withErrorHandler(() => { throw e; }, 'تحديث بيانات الشركة', { details: { data } });
    return { success: false, error: parseDbError(e) };
  }
}
