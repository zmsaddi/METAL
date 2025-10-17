// src/services/database/users.js
import { db } from '@data/db';
import bcrypt from 'bcryptjs';
import logger from '@services/logger';
import {
  validatePassword,
  generateSecurePassword,
  passwordNeedsChange,
  isUsingDefaultPassword,
  PASSWORD_REQUIREMENTS
} from '../validation/passwordPolicy.js';

/* ============================================
   PASSWORD HASHING
   ============================================ */

const SALT_ROUNDS = 12; // Increased from 10 for better security

export function hashPassword(password) {
  // Use bcrypt with salt rounds = 12 for secure password hashing
  return bcrypt.hashSync(password, SALT_ROUNDS);
}

export function verifyPassword(password, hash) {
  // bcrypt handles salt internally, so we can compare directly
  return bcrypt.compareSync(password, hash);
}

/* ============================================
   USER OPERATIONS
   ============================================ */

export async function getAllUsers() {
  try {
    // Use Dexie to get all users
    const users = await db.users.orderBy('username').toArray();
    return users.map(user => ({
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      is_active: user.is_active,
      created_at: user.created_at,
      created_by: user.created_by
    }));
  } catch (e) {
    logger.error('Get users error:', e);
    return [];
  }
}

export async function getUserById(id) {
  try {
    const user = await db.users.get(id);

    if (user) {
      return {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        is_active: user.is_active,
        created_at: user.created_at,
        created_by: user.created_by
      };
    }

    return null;
  } catch (e) {
    logger.error('Get user by id error:', e);
    return null;
  }
}

export async function getUserByUsername(username) {
  try {
    const user = await db.users
      .where('username')
      .equalsIgnoreCase(username)
      .first();

    if (user) {
      return {
        id: user.id,
        username: user.username,
        password_hash: user.password_hash,
        display_name: user.display_name,
        is_active: user.is_active,
        is_default_password: user.is_default_password,
        last_password_change: user.last_password_change
      };
    }

    return null;
  } catch (e) {
    logger.error('Get user by username error:', e);
    return null;
  }
}

export async function authenticateUser(username, password) {
  const user = await getUserByUsername(username);

  if (!user) {
    return { success: false, error: 'اسم المستخدم غير موجود' };
  }

  if (!user.is_active) {
    return { success: false, error: 'هذا الحساب معطل' };
  }

  // Check if user has no password set (initial setup)
  const hasNoPassword = !user.password_hash || user.password_hash === '';

  if (hasNoPassword) {
    // Allow login without password for initial setup
    if (password && password !== '') {
      return { success: false, error: 'لم يتم تعيين كلمة مرور بعد. اترك حقل كلمة المرور فارغاً' };
    }

    // Force password change on first login
    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name
      },
      requirePasswordChange: true,
      passwordWarnings: ['يجب تعيين كلمة مرور للحساب'],
      isInitialSetup: true
    };
  }

  // Normal password verification for users with passwords
  if (!verifyPassword(password, user.password_hash)) {
    return { success: false, error: 'كلمة المرور غير صحيحة' };
  }

  // Check if password needs to be changed
  let requirePasswordChange = false;
  let passwordWarnings = [];

  // Check password strength
  const passwordValidation = validatePassword(password, {
    userInfo: { username: user.username }
  });

  if (!passwordValidation.valid || passwordValidation.strength.score < 60) {
    requirePasswordChange = true;
    passwordWarnings.push('كلمة المرور الحالية ضعيفة ويجب تغييرها');
  }

  // Check if using default password
  if (user.is_default_password) {
    requirePasswordChange = true;
    passwordWarnings.push('يجب تغيير كلمة المرور الافتراضية');
  }

  // Check password age (if last_password_change column exists)
  if (user.last_password_change) {
    if (passwordNeedsChange(user.last_password_change)) {
      requirePasswordChange = true;
      passwordWarnings.push('انتهت صلاحية كلمة المرور ويجب تغييرها');
    }
  }

  // Return user without password hash
  return {
    success: true,
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name
    },
    requirePasswordChange,
    passwordWarnings
  };
}

export async function addUser(data, currentUser) {
  const { username, password, display_name } = data;

  // Validation
  if (!username || username.trim().length < 3) {
    throw new Error('اسم المستخدم يجب أن يكون 3 أحرف على الأقل');
  }

  // Validate password against policy
  const passwordValidation = validatePassword(password, {
    userInfo: {
      username: username.trim(),
      fullName: display_name
    }
  });

  if (!passwordValidation.valid) {
    throw new Error(`كلمة المرور غير صالحة:\n${passwordValidation.errors.join('\n')}`);
  }

  if (passwordValidation.strength.score < 60) {
    throw new Error('كلمة المرور ضعيفة جداً. يرجى اختيار كلمة مرور أقوى');
  }

  // Check if username exists
  const existing = await getUserByUsername(username);
  if (existing) {
    throw new Error('اسم المستخدم موجود مسبقاً');
  }

  try {
    const userId = await db.users.add({
      username: username.trim(),
      password_hash: hashPassword(password),
      display_name: display_name || username,
      is_active: 1,
      created_at: new Date().toISOString(),
      created_by: currentUser
    });

    return { success: true, userId };
  } catch (e) {
    throw new Error(`فشل إضافة المستخدم: ${e.message}`);
  }
}

export async function updateUser(userId, data, currentUser) {
  const { display_name, is_active } = data;

  try {
    await db.users.update(userId, {
      display_name,
      is_active: is_active ? 1 : 0,
      updated_at: new Date().toISOString(),
      updated_by: currentUser
    });

    return { success: true };
  } catch (e) {
    throw new Error(`فشل تحديث المستخدم: ${e.message}`);
  }
}

export async function changeUserPassword(userId, newPassword, currentUser) {
  // Get user info for validation
  const user = await getUserById(userId);
  if (!user) {
    throw new Error('المستخدم غير موجود');
  }

  // Validate password against policy
  const passwordValidation = validatePassword(newPassword, {
    userInfo: {
      username: user.username,
      fullName: user.display_name
    }
  });

  if (!passwordValidation.valid) {
    throw new Error(`كلمة المرور غير صالحة:\n${passwordValidation.errors.join('\n')}`);
  }

  if (passwordValidation.strength.score < 60) {
    throw new Error('كلمة المرور ضعيفة جداً. يرجى اختيار كلمة مرور أقوى');
  }

  try {
    await db.users.update(userId, {
      password_hash: hashPassword(newPassword),
      updated_at: new Date().toISOString(),
      updated_by: currentUser
    });

    return { success: true };
  } catch (e) {
    throw new Error(`فشل تغيير كلمة المرور: ${e.message}`);
  }
}

export async function deleteUser(userId) {
  // Prevent deleting the main admin user (id = 1)
  if (userId === 1) {
    throw new Error('لا يمكن حذف المستخدم الرئيسي');
  }

  try {
    await db.users.delete(userId);
    return { success: true };
  } catch (e) {
    throw new Error(`فشل حذف المستخدم: ${e.message}`);
  }
}
