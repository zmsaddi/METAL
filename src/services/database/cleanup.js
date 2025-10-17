// src/services/database/cleanup.js
/**
 * Database and Storage Cleanup Utilities
 *
 * WARNING: These functions delete data permanently!
 * Use only for development/testing or when explicitly requested by user.
 */

import { clearAllIndexedDB } from '../storage/indexedDBStorage.js';

/**
 * Clear all localStorage data related to the application
 * @returns {object} Cleanup result
 */
export function clearLocalStorage() {
  try {
    const keys = [
      'metalsheets_database',
      'metalsheets_auto_backup',
      'metalsheets_session',
      'metalsheets_user'
    ];

    const clearedKeys = [];
    keys.forEach(key => {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
        clearedKeys.push(key);
      }
    });

    console.info('✅ localStorage cleared:', clearedKeys);

    return {
      success: true,
      cleared: clearedKeys,
      message: `تم حذف ${clearedKeys.length} عنصر من localStorage`
    };
  } catch (error) {
    console.error('❌ localStorage clear failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Clear all IndexedDB data
 * @returns {Promise<object>} Cleanup result
 */
export async function clearIndexedDB() {
  try {
    const result = await clearAllIndexedDB();
    console.info('✅ IndexedDB cleared');
    return result;
  } catch (error) {
    console.error('❌ IndexedDB clear failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Clear all sessionStorage data
 * @returns {object} Cleanup result
 */
export function clearSessionStorage() {
  try {
    const itemCount = sessionStorage.length;
    sessionStorage.clear();

    console.info('✅ sessionStorage cleared');

    return {
      success: true,
      cleared: itemCount,
      message: `تم حذف ${itemCount} عنصر من sessionStorage`
    };
  } catch (error) {
    console.error('❌ sessionStorage clear failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Complete database wipe - clears everything
 * @returns {Promise<object>} Cleanup result
 */
export async function completeDataWipe() {
  console.warn('🚨 COMPLETE DATA WIPE INITIATED');

  const results = {
    localStorage: null,
    sessionStorage: null,
    indexedDB: null
  };

  try {
    // Clear localStorage
    results.localStorage = clearLocalStorage();

    // Clear sessionStorage
    results.sessionStorage = clearSessionStorage();

    // Clear IndexedDB
    results.indexedDB = await clearIndexedDB();

    const allSuccess =
      results.localStorage.success &&
      results.sessionStorage.success &&
      results.indexedDB.success;

    console.info('✅ Complete data wipe finished');

    return {
      success: allSuccess,
      results: results,
      message: allSuccess
        ? 'تم حذف جميع البيانات بنجاح'
        : 'تم الحذف مع بعض الأخطاء'
    };

  } catch (error) {
    console.error('❌ Complete data wipe failed:', error);
    return {
      success: false,
      results: results,
      error: error.message
    };
  }
}

/**
 * Clear only database data (keep session/user data)
 * @returns {Promise<object>} Cleanup result
 */
export async function clearDatabaseOnly() {
  console.warn('🗑️ Clearing database data only');

  try {
    // Remove main database from localStorage
    localStorage.removeItem('metalsheets_database');

    // Remove backup from localStorage
    localStorage.removeItem('metalsheets_auto_backup');

    // Clear IndexedDB
    const indexedDBResult = await clearIndexedDB();

    console.info('✅ Database cleared (session data preserved)');

    return {
      success: indexedDBResult.success,
      message: 'تم حذف قاعدة البيانات (تم الاحتفاظ ببيانات الجلسة)'
    };

  } catch (error) {
    console.error('❌ Database clear failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Get storage usage information
 * @returns {Promise<object>} Storage info
 */
export async function getStorageUsage() {
  const usage = {
    localStorage: {
      size: 0,
      items: 0,
      keys: []
    },
    sessionStorage: {
      size: 0,
      items: 0
    },
    indexedDB: {
      available: false
    }
  };

  try {
    // localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      if (key && key.startsWith('metalsheets_')) {
        usage.localStorage.items++;
        usage.localStorage.size += (key.length + value.length) * 2; // rough UTF-16 estimate
        usage.localStorage.keys.push(key);
      }
    }
    usage.localStorage.sizeMB = (usage.localStorage.size / (1024 * 1024)).toFixed(2);

    // sessionStorage
    usage.sessionStorage.items = sessionStorage.length;
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      const value = sessionStorage.getItem(key);
      usage.sessionStorage.size += (key.length + value.length) * 2;
    }
    usage.sessionStorage.sizeMB = (usage.sessionStorage.size / (1024 * 1024)).toFixed(2);

    // IndexedDB
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      usage.indexedDB = {
        available: true,
        quota: estimate.quota,
        usage: estimate.usage,
        quotaMB: (estimate.quota / (1024 * 1024)).toFixed(2),
        usageMB: (estimate.usage / (1024 * 1024)).toFixed(2),
        percentage: ((estimate.usage / estimate.quota) * 100).toFixed(2)
      };
    }

    return usage;

  } catch (error) {
    console.error('Error getting storage usage:', error);
    return usage;
  }
}

/**
 * Interactive cleanup with confirmation
 * @param {boolean} skipConfirmation - Skip confirmation dialog
 * @returns {Promise<object>} Cleanup result
 */
export async function interactiveCleanup(skipConfirmation = false) {
  if (!skipConfirmation) {
    const confirmed = window.confirm(
      '⚠️ تحذير!\n\n' +
      'سيتم حذف جميع البيانات نهائياً:\n' +
      '• قاعدة البيانات\n' +
      '• النسخ الاحتياطية\n' +
      '• بيانات الجلسة\n\n' +
      'هل أنت متأكد؟'
    );

    if (!confirmed) {
      return {
        success: false,
        cancelled: true,
        message: 'تم الإلغاء'
      };
    }
  }

  // Show storage usage before cleanup
  const usageBefore = await getStorageUsage();
  console.info('📊 Storage before cleanup:', usageBefore);

  // Perform cleanup
  const result = await completeDataWipe();

  // Show storage usage after cleanup
  const usageAfter = await getStorageUsage();
  console.info('📊 Storage after cleanup:', usageAfter);

  return {
    ...result,
    usageBefore,
    usageAfter
  };
}

// Export for window/console access
if (typeof window !== 'undefined') {
  window.clearDatabase = clearDatabaseOnly;
  window.clearAllData = completeDataWipe;
  window.getStorageUsage = getStorageUsage;
  window.interactiveCleanup = interactiveCleanup;
}
