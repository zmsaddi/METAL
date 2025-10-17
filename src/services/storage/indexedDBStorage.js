// src/services/storage/indexedDBStorage.js
import logger from '@services/logger';
/**
 * IndexedDB Storage Layer for Large Database Support
 *
 * Provides storage for databases up to 500MB+ (browser dependent)
 * - Chrome/Edge: ~60% of disk space
 * - Firefox: Up to 2GB per origin
 * - Safari: Up to 1GB per origin
 *
 * This replaces localStorage which has a ~5-10MB limit
 */

const DB_NAME = 'MetalSheetsDB';
const DB_VERSION = 1;
const STORE_NAME = 'database';
const DB_KEY = 'metalsheets_main';
const BACKUP_KEY = 'metalsheets_backup';

/**
 * Open IndexedDB connection
 */
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('فشل فتح قاعدة البيانات: ' + request.error?.message));
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

/**
 * Save database to IndexedDB
 * @param {string} data - Serialized database data
 * @param {string} key - Storage key (default: main database)
 * @returns {Promise<{success: boolean, size?: number, error?: string}>}
 */
export async function saveToIndexedDB(data, key = DB_KEY) {
  try {
    const db = await openDB();

    // Calculate size
    const sizeInMB = new Blob([data]).size / (1024 * 1024);

    // Prepare storage envelope with metadata
    const envelope = {
      data: data,
      savedAt: new Date().toISOString(),
      size: sizeInMB,
      version: DB_VERSION
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(envelope, key);

      request.onsuccess = () => {
        db.close();
        resolve({
          success: true,
          size: sizeInMB,
          message: `تم الحفظ: ${sizeInMB.toFixed(2)} MB`
        });
      };

      request.onerror = () => {
        db.close();
        reject(new Error('فشل حفظ البيانات: ' + request.error?.message));
      };

      transaction.onerror = () => {
        db.close();
        if (transaction.error?.name === 'QuotaExceededError') {
          reject({
            success: false,
            error: 'تجاوز حد التخزين! يرجى حذف البيانات القديمة أو زيادة المساحة المتاحة.',
            quotaExceeded: true
          });
        } else {
          reject(new Error('فشل المعاملة: ' + transaction.error?.message));
        }
      };
    });

  } catch (error) {
    logger.error('IndexedDB save error:', error);
    return {
      success: false,
      error: error.message || 'خطأ غير معروف'
    };
  }
}

/**
 * Load database from IndexedDB
 * @param {string} key - Storage key (default: main database)
 * @returns {Promise<{success: boolean, data?: string, size?: number, error?: string}>}
 */
export async function loadFromIndexedDB(key = DB_KEY) {
  try {
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => {
        db.close();

        const result = request.result;

        if (!result) {
          resolve({
            success: false,
            error: 'لا توجد بيانات محفوظة',
            notFound: true
          });
          return;
        }

        resolve({
          success: true,
          data: result.data,
          size: result.size,
          savedAt: result.savedAt,
          message: `تم التحميل: ${result.size?.toFixed(2) || '?'} MB`
        });
      };

      request.onerror = () => {
        db.close();
        reject(new Error('فشل تحميل البيانات: ' + request.error?.message));
      };
    });

  } catch (error) {
    logger.error('IndexedDB load error:', error);
    return {
      success: false,
      error: error.message || 'خطأ غير معروف'
    };
  }
}

/**
 * Delete database from IndexedDB
 * @param {string} key - Storage key
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function deleteFromIndexedDB(key = DB_KEY) {
  try {
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(key);

      request.onsuccess = () => {
        db.close();
        resolve({ success: true });
      };

      request.onerror = () => {
        db.close();
        reject(new Error('فشل حذف البيانات: ' + request.error?.message));
      };
    });

  } catch (error) {
    logger.error('IndexedDB delete error:', error);
    return {
      success: false,
      error: error.message || 'خطأ غير معروف'
    };
  }
}

/**
 * Get storage statistics
 * @returns {Promise<{success: boolean, quota?: number, usage?: number, available?: number, percentage?: number}>}
 */
export async function getStorageInfo() {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      const quota = estimate.quota || 0;
      const usage = estimate.usage || 0;
      const available = quota - usage;
      const percentage = quota > 0 ? (usage / quota) * 100 : 0;

      return {
        success: true,
        quota: quota,
        usage: usage,
        available: available,
        percentage: percentage,
        quotaMB: (quota / (1024 * 1024)).toFixed(2),
        usageMB: (usage / (1024 * 1024)).toFixed(2),
        availableMB: (available / (1024 * 1024)).toFixed(2)
      };
    } else {
      return {
        success: false,
        error: 'Storage API غير مدعوم في هذا المتصفح'
      };
    }
  } catch (error) {
    logger.error('Storage info error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Check if IndexedDB is available
 * @returns {boolean}
 */
export function isIndexedDBAvailable() {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

/**
 * Migrate data from localStorage to IndexedDB
 * @returns {Promise<{success: boolean, migrated?: boolean, error?: string}>}
 */
export async function migrateFromLocalStorage() {
  try {
    logger.info('🔄 بدء ترحيل البيانات من localStorage إلى IndexedDB...');

    // Check if data exists in localStorage
    const localData = localStorage.getItem('metalsheets_database');
    const localBackup = localStorage.getItem('metalsheets_auto_backup');

    if (!localData && !localBackup) {
      return {
        success: true,
        migrated: false,
        message: 'لا توجد بيانات للترحيل'
      };
    }

    let migratedCount = 0;

    // Migrate main database
    if (localData) {
      const saveResult = await saveToIndexedDB(localData, DB_KEY);
      if (saveResult.success) {
        migratedCount++;
        logger.info('✅ تم ترحيل قاعدة البيانات الرئيسية');
      } else {
        throw new Error('فشل ترحيل قاعدة البيانات الرئيسية');
      }
    }

    // Migrate backup
    if (localBackup) {
      const saveBackupResult = await saveToIndexedDB(localBackup, BACKUP_KEY);
      if (saveBackupResult.success) {
        migratedCount++;
        logger.info('✅ تم ترحيل النسخة الاحتياطية');
      }
    }

    // After successful migration, we keep localStorage data as backup
    // User can manually clear it later if needed

    return {
      success: true,
      migrated: true,
      count: migratedCount,
      message: `تم ترحيل ${migratedCount} قاعدة بيانات بنجاح`
    };

  } catch (error) {
    logger.error('Migration error:', error);
    return {
      success: false,
      error: error.message || 'فشل الترحيل'
    };
  }
}

/**
 * Save backup to IndexedDB
 * @param {object} backupData - Backup data object
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function saveBackup(backupData) {
  try {
    const serialized = JSON.stringify(backupData);
    return await saveToIndexedDB(serialized, BACKUP_KEY);
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Load backup from IndexedDB
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function loadBackup() {
  try {
    const result = await loadFromIndexedDB(BACKUP_KEY);

    if (result.success && result.data) {
      const parsed = JSON.parse(result.data);
      return {
        success: true,
        data: parsed
      };
    }

    return result;
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Delete backup from IndexedDB
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function deleteBackup() {
  return await deleteFromIndexedDB(BACKUP_KEY);
}

/**
 * Clear all IndexedDB data (nuclear option)
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function clearAllIndexedDB() {
  try {
    return new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(DB_NAME);

      request.onsuccess = () => {
        resolve({
          success: true,
          message: 'تم حذف جميع البيانات من IndexedDB'
        });
      };

      request.onerror = () => {
        reject(new Error('فشل حذف قاعدة البيانات'));
      };

      request.onblocked = () => {
        reject(new Error('حذف قاعدة البيانات محظور - يرجى إغلاق جميع علامات التبويب'));
      };
    });
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}
