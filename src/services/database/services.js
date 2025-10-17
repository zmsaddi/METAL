// src/services/database/services.js
import logger from '@services/logger';
import { db } from '@data/db';
import { validators, parseDbError } from './validators.js';

/* ============================================
   SERVICE TYPES MANAGEMENT
   ============================================ */

export async function getServiceTypes(activeOnly = false) {
  try {
    let query = db.service_types.orderBy('id');

    if (activeOnly) {
      const allServices = await query.toArray();
      return allServices.filter(s => s.is_active === 1);
    }

    const services = await query.toArray();

    return services.map(row => ({
      id: row.id,
      name_ar: row.name_ar,
      name_en: row.name_en,
      default_cost: row.default_cost ?? 0,
      is_active: row.is_active,
      is_default: row.is_default,
      created_at: row.created_at
    }));
  } catch (e) {
    logger.error('Get service types error:', e);
    return [];
  }
}

export async function addServiceType(data) {
  try {
    const nameError = validators.required(data.name_ar, 'اسم الخدمة');
    if (nameError) {
      return { success: false, error: nameError };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    const id = await db.service_types.add({
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      default_cost: parseFloat(data.default_cost) || 0,
      is_active: data.is_active !== false ? 1 : 0,
      is_default: data.is_default ? 1 : 0,
      created_by: currentUser,
      created_at: new Date().toISOString()
    });

    return { success: true, id };

  } catch (e) {
    logger.error('Add service type error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export async function updateServiceType(serviceId, data) {
  try {
    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.service_types.update(serviceId, {
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      default_cost: parseFloat(data.default_cost) || 0,
      is_active: data.is_active ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update service type error:', e);
    return { success: false, error: parseDbError(e) };
  }
}
