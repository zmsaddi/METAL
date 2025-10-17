// src/services/database/paymentMethods.js
import logger from '@services/logger';
import { db } from '@data/db';
import { validators, parseDbError } from './validators.js';

/* ============================================
   PAYMENT METHODS MANAGEMENT
   ============================================ */

export async function getPaymentMethods(activeOnly = false) {
  try {
    let query = db.payment_methods.orderBy('name_ar');

    if (activeOnly) {
      const allMethods = await query.toArray();
      return allMethods.filter(m => m.is_active === 1);
    }

    const methods = await query.toArray();

    return methods.map(row => ({
      id: row.id,
      name_ar: row.name_ar,
      name_en: row.name_en,
      is_active: row.is_active,
      created_at: row.created_at
    }));
  } catch (e) {
    logger.error('Get payment methods error:', e);
    return [];
  }
}

/* ============================================
   CRITICAL FIX: PAYMENT METHODS FOR UI
   ============================================ */

export async function getPaymentMethodsForUI(activeOnly = true) {
  const methods = await getPaymentMethods(activeOnly);
  return methods.map(m => ({
    id: m.id,
    name: m.name_ar,
    name_ar: m.name_ar,
    name_en: m.name_en,
    is_active: m.is_active
  }));
}

export async function addPaymentMethod(data) {
  try {
    const nameError = validators.required(data.name_ar, 'اسم طريقة الدفع');
    if (nameError) {
      return { success: false, error: nameError };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    const id = await db.payment_methods.add({
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      is_active: data.is_active !== false ? 1 : 0,
      created_by: currentUser,
      created_at: new Date().toISOString()
    });

    return { success: true, id };

  } catch (e) {
    logger.error('Add payment method error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export async function updatePaymentMethod(methodId, data) {
  try {
    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.payment_methods.update(methodId, {
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      is_active: data.is_active ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update payment method error:', e);
    return { success: false, error: parseDbError(e) };
  }
}
