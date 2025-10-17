// src/services/database/metalTypes.js
import { db } from '@data/db';
import { validators, parseDbError } from './validators.js';
import logger from '@services/logger';

// Re-export code generator for convenience (note: this will need updating if generateSheetCode is still needed)
// export { generateSheetCode };

/* ============================================
   METAL TYPES MANAGEMENT
   ============================================ */

export async function getMetalTypes(activeOnly = false) {
  try {
    let query = db.metal_types.orderBy('id');

    if (activeOnly) {
      const allMetals = await query.toArray();
      return allMetals.filter(m => m.is_active === 1);
    }

    const metals = await query.toArray();

    return metals.map(row => ({
      id: row.id,
      name_ar: row.name_ar,
      name_en: row.name_en,
      abbreviation: row.abbreviation,
      density: row.density,
      is_active: row.is_active ?? 1,
      created_at: row.created_at
    }));
  } catch (e) {
    logger.error('Get metal types error:', e);
    return [];
  }
}

export async function addMetalType(data) {
  try {
    const errors = [];

    const nameError = validators.required(data.name_ar, 'اسم المعدن');
    if (nameError) errors.push(nameError);

    const abbrError = validators.required(data.abbreviation, 'اختصار المعدن');
    if (abbrError) errors.push(abbrError);

    if (data.density) {
      const densityError = validators.positiveNumber(data.density, 'الكثافة');
      if (densityError) errors.push(densityError);
    }

    if (errors.length > 0) {
      return { success: false, error: errors.join('. ') };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    const id = await db.metal_types.add({
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      abbreviation: data.abbreviation.toUpperCase().trim(),
      density: data.density ? parseFloat(data.density) : null,
      is_active: data.is_active !== false ? 1 : 0,
      created_by: currentUser,
      created_at: new Date().toISOString()
    });

    return { success: true, id };

  } catch (e) {
    logger.error('Add metal type error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export async function updateMetalType(metalId, data) {
  try {
    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.metal_types.update(metalId, {
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      abbreviation: data.abbreviation.toUpperCase().trim(),
      density: data.density ? parseFloat(data.density) : null,
      is_active: data.is_active ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update metal type error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

/* ============================================
   GRADES MANAGEMENT
   ============================================ */

export async function getGrades(metalTypeId = null, activeOnly = false) {
  try {
    let grades = await db.grades.toArray();

    // Filter by metal_type_id if provided
    if (metalTypeId) {
      grades = grades.filter(g => g.metal_type_id === metalTypeId);
    }

    // Filter by is_active if needed
    if (activeOnly) {
      grades = grades.filter(g => g.is_active === 1);
    }

    // Enrich with metal names
    const metalTypes = await db.metal_types.toArray();
    const metalMap = new Map(metalTypes.map(m => [m.id, m.name_ar]));

    return grades
      .map(row => ({
        id: row.id,
        metal_type_id: row.metal_type_id,
        name: row.name,
        is_active: row.is_active ?? 1,
        metal_name: metalMap.get(row.metal_type_id) || '',
        created_at: row.created_at
      }))
      .sort((a, b) => {
        if (a.metal_type_id === b.metal_type_id) {
          return a.name.localeCompare(b.name);
        }
        return a.metal_type_id - b.metal_type_id;
      });
  } catch (e) {
    logger.error('Get grades error:', e);
    return [];
  }
}

export async function addGrade(data) {
  try {
    const errors = [];

    const metalError = validators.required(data.metal_type_id, 'نوع المعدن');
    if (metalError) errors.push(metalError);

    const nameError = validators.required(data.name, 'اسم الدرجة');
    if (nameError) errors.push(nameError);

    if (errors.length > 0) {
      return { success: false, error: errors.join('. ') };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    const id = await db.grades.add({
      metal_type_id: data.metal_type_id,
      name: data.name.trim(),
      is_active: data.is_active !== false ? 1 : 0,
      created_by: currentUser,
      created_at: new Date().toISOString()
    });

    return { success: true, id };

  } catch (e) {
    logger.error('Add grade error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export async function updateGrade(gradeId, data) {
  try {
    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.grades.update(gradeId, {
      name: data.name.trim(),
      is_active: data.is_active ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update grade error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

/* ============================================
   FINISHES MANAGEMENT
   ============================================ */

export async function getFinishes(metalTypeId = null, activeOnly = false) {
  try {
    let finishes = await db.finishes.toArray();

    // Filter by metal_type_id if provided
    if (metalTypeId) {
      finishes = finishes.filter(f => f.metal_type_id === metalTypeId);
    }

    // Filter by is_active if needed
    if (activeOnly) {
      finishes = finishes.filter(f => f.is_active === 1);
    }

    // Enrich with metal names
    const metalTypes = await db.metal_types.toArray();
    const metalMap = new Map(metalTypes.map(m => [m.id, m.name_ar]));

    return finishes
      .map(row => ({
        id: row.id,
        metal_type_id: row.metal_type_id,
        name_ar: row.name_ar,
        name_en: row.name_en,
        is_active: row.is_active ?? 1,
        metal_name: metalMap.get(row.metal_type_id) || '',
        created_at: row.created_at
      }))
      .sort((a, b) => {
        if (a.metal_type_id === b.metal_type_id) {
          return a.name_ar.localeCompare(b.name_ar);
        }
        return a.metal_type_id - b.metal_type_id;
      });
  } catch (e) {
    logger.error('Get finishes error:', e);
    return [];
  }
}

export async function addFinish(data) {
  try {
    const errors = [];

    const metalError = validators.required(data.metal_type_id, 'نوع المعدن');
    if (metalError) errors.push(metalError);

    const nameError = validators.required(data.name_ar, 'اسم التشطيب');
    if (nameError) errors.push(nameError);

    if (errors.length > 0) {
      return { success: false, error: errors.join('. ') };
    }

    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    const id = await db.finishes.add({
      metal_type_id: data.metal_type_id,
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      is_active: data.is_active !== false ? 1 : 0,
      created_by: currentUser,
      created_at: new Date().toISOString()
    });

    return { success: true, id };

  } catch (e) {
    logger.error('Add finish error:', e);
    return { success: false, error: parseDbError(e) };
  }
}

export async function updateFinish(finishId, data) {
  try {
    // Get current user from auth store
    const authStore = JSON.parse(localStorage.getItem('auth-store') || '{}');
    const currentUser = authStore?.state?.user?.username || 'system';

    await db.finishes.update(finishId, {
      name_ar: data.name_ar.trim(),
      name_en: data.name_en ? data.name_en.trim() : null,
      is_active: data.is_active ? 1 : 0,
      updated_by: currentUser,
      updated_at: new Date().toISOString()
    });

    return { success: true };

  } catch (e) {
    logger.error('Update finish error:', e);
    return { success: false, error: parseDbError(e) };
  }
}
