/**
 * Storage Helper - Safe localStorage/sessionStorage operations
 * Provides error handling and fallback for storage operations
 */

import logger from '@services/logger';

/**
 * Safely get and parse JSON from storage
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if key doesn't exist or parse fails
 * @param {'local'|'session'} type - Storage type
 * @returns {any} Parsed value or default
 */
export function safeGetItem(key, defaultValue = null, type = 'local') {
  try {
    const storage = type === 'session' ? sessionStorage : localStorage;
    const item = storage.getItem(key);

    if (item === null || item === undefined) {
      return defaultValue;
    }

    // Try to parse as JSON
    try {
      return JSON.parse(item);
    } catch {
      // If not JSON, return as string
      return item;
    }
  } catch (error) {
    logger.error(`Storage get error for key ${key}:`, error);
    return defaultValue;
  }
}

/**
 * Safely set item in storage
 * @param {string} key - Storage key
 * @param {any} value - Value to store (will be stringified if object)
 * @param {'local'|'session'} type - Storage type
 * @returns {boolean} Success status
 */
export function safeSetItem(key, value, type = 'local') {
  try {
    const storage = type === 'session' ? sessionStorage : localStorage;
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    storage.setItem(key, stringValue);
    return true;
  } catch (error) {
    logger.error(`Storage set error for key ${key}:`, error);
    // Handle quota exceeded error
    if (error.name === 'QuotaExceededError') {
      logger.warn('Storage quota exceeded, attempting cleanup...');
      clearOldStorageItems(type);
      // Try once more
      try {
        const storage = type === 'session' ? sessionStorage : localStorage;
        const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        storage.setItem(key, stringValue);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

/**
 * Safely remove item from storage
 * @param {string} key - Storage key
 * @param {'local'|'session'} type - Storage type
 * @returns {boolean} Success status
 */
export function safeRemoveItem(key, type = 'local') {
  try {
    const storage = type === 'session' ? sessionStorage : localStorage;
    storage.removeItem(key);
    return true;
  } catch (error) {
    logger.error(`Storage remove error for key ${key}:`, error);
    return false;
  }
}

/**
 * Get auth store safely
 * @returns {object} Auth store state or default
 */
export function getAuthStore() {
  const defaultAuth = { state: { user: null, isAuthenticated: false } };

  try {
    const authData = localStorage.getItem('auth-store');
    if (!authData) return defaultAuth;

    const parsed = JSON.parse(authData);
    return parsed || defaultAuth;
  } catch (error) {
    logger.error('Failed to parse auth store:', error);
    return defaultAuth;
  }
}

/**
 * Get current user safely
 * @returns {object|null} Current user or null
 */
export function getCurrentUser() {
  const authStore = getAuthStore();
  return authStore?.state?.user || null;
}

/**
 * Get current username safely
 * @returns {string} Username or 'system'
 */
export function getCurrentUsername() {
  const user = getCurrentUser();
  return user?.username || 'system';
}

/**
 * Clear old storage items to free space
 * @param {'local'|'session'} type - Storage type
 */
function clearOldStorageItems(type = 'local') {
  try {
    const storage = type === 'session' ? sessionStorage : localStorage;
    const keysToKeep = [
      'auth-store',
      'metalsheets_session',
      'metalsheets_user',
      'theme-preferences'
    ];

    // Get all keys
    const keys = Object.keys(storage);

    // Remove old/temporary items
    keys.forEach(key => {
      if (!keysToKeep.includes(key) && key.startsWith('temp_')) {
        storage.removeItem(key);
      }
    });

    logger.info('Cleared old storage items');
  } catch (error) {
    logger.error('Failed to clear old storage items:', error);
  }
}

/**
 * Check if storage is available
 * @param {'local'|'session'} type - Storage type
 * @returns {boolean} Availability status
 */
export function isStorageAvailable(type = 'local') {
  try {
    const storage = type === 'session' ? sessionStorage : localStorage;
    const testKey = '__storage_test__';
    storage.setItem(testKey, 'test');
    storage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get storage size info
 * @returns {object} Storage usage info
 */
export function getStorageInfo() {
  try {
    const local = localStorage;
    const session = sessionStorage;

    let localSize = 0;
    let sessionSize = 0;

    // Calculate localStorage size
    for (let key in local) {
      if (local.hasOwnProperty(key)) {
        localSize += local[key].length + key.length;
      }
    }

    // Calculate sessionStorage size
    for (let key in session) {
      if (session.hasOwnProperty(key)) {
        sessionSize += session[key].length + key.length;
      }
    }

    return {
      localStorage: {
        size: localSize,
        sizeKB: (localSize / 1024).toFixed(2),
        items: Object.keys(local).length
      },
      sessionStorage: {
        size: sessionSize,
        sizeKB: (sessionSize / 1024).toFixed(2),
        items: Object.keys(session).length
      },
      total: {
        size: localSize + sessionSize,
        sizeKB: ((localSize + sessionSize) / 1024).toFixed(2)
      }
    };
  } catch (error) {
    logger.error('Failed to get storage info:', error);
    return null;
  }
}

// Export all functions as default object too
export default {
  safeGetItem,
  safeSetItem,
  safeRemoveItem,
  getAuthStore,
  getCurrentUser,
  getCurrentUsername,
  isStorageAvailable,
  getStorageInfo
};