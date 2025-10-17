// src/utils/database/core.js
import initSqlJs from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { validators, parseDbError } from './validators.js';
import {
  encryptPersistedData,
  decryptPersistedData,
  decryptDataStrict,
  deobfuscateData
} from '../security/encryption.js';
import {
  saveToIndexedDB,
  loadFromIndexedDB,
  saveBackup,
  loadBackup,
  deleteBackup,
  isIndexedDBAvailable,
  migrateFromLocalStorage,
  getStorageInfo
} from '../storage/indexedDBStorage.js';

export let db = null;

// Global current user context (set by App.jsx after login)
let currentUserContext = 'System';

const scheduleIdleCallback = (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function')
  ? window.requestIdleCallback.bind(window)
  : (cb, options) => {
      const timeout = options && typeof options.timeout === 'number' ? options.timeout : 16;
      return setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 0 }), timeout);
    };

export function setCurrentUser(username) {
  currentUserContext = username || 'System';
}

export function getCurrentUser() {
  return currentUserContext;
}

/* ============================================
   TRANSACTION HELPERS
   ============================================ */

export const tx = {
  begin(mode = 'DEFERRED') {
    try {
      db.run(`BEGIN ${mode}`);
    } catch (e) {
      console.error('Begin transaction failed:', e);
    }
  },
  commit() {
    try {
      db.run('COMMIT');
    } catch (e) {
      console.error('Commit failed:', e);
    }
  },
  rollback() {
    try {
      db.run('ROLLBACK');
    } catch (e) {}
  },
};

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
export const safe = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export function lastId() {
  try {
    const res = db.exec('SELECT last_insert_rowid() AS id');
    return res?.[0]?.values?.[0]?.[0] ?? null;
  } catch {
    return null;
  }
}

export function hasColumn(table, col) {
  try {
    const r = db.exec(`PRAGMA table_info(${table})`);
    return r.length && r[0].values.some((row) => row[1] === col);
  } catch {
    return false;
  }
}

/* ============================================
   DATABASE PERSISTENCE
   ============================================ */

const AUTO_BACKUP_SIZE_MB = 4.0;
let saveTimeout = null;
let pendingBackup = false;

async function performAutoBackup(sizeInMB) {
  if (pendingBackup) return;
  pendingBackup = true;

  try {
    const { exportDatabaseToJSON } = await import('./reset.js');
    const exportResult = exportDatabaseToJSON();

    if (exportResult.success) {
      const backupData = {
        timestamp: new Date().toISOString(),
        size: sizeInMB.toFixed(2) + ' MB',
        data: exportResult.data
      };

      // Save to IndexedDB instead of localStorage
      await saveBackup(backupData);

      if (process.env.NODE_ENV === 'development') {
        console.info(`✅ Auto backup created: ${sizeInMB.toFixed(2)} MB`);
      }
    }
  } catch (err) {
    console.error('Auto backup error:', err);
  } finally {
    pendingBackup = false;
  }
}

async function initializeFreshDatabase(SQLInstance) {
  db = new SQLInstance.Database();

  // Enable critical SQLite pragmas for new DB
  db.run('PRAGMA foreign_keys = ON');
  db.run('PRAGMA journal_mode = WAL');
  db.run('PRAGMA synchronous = NORMAL');

  const { createAllTables, insertDefaultData } = await import('./schema.js');
  createAllTables();
  insertDefaultData();
}

async function saveDatabaseImmediate() {
  if (!db) return { success: false, error: 'No database' };

  try {
    const data = db.export();
    const serialized = JSON.stringify(Array.from(data));
    const sizeInMB = new Blob([serialized]).size / (1024 * 1024);

    if (sizeInMB >= AUTO_BACKUP_SIZE_MB && !pendingBackup) {
      scheduleIdleCallback(() => performAutoBackup(sizeInMB), { timeout: 5000 });
    }

    // Updated warning threshold for IndexedDB (much larger capacity)
    if (sizeInMB > 400) {
      console.warn(`⚠️ Database size: ${sizeInMB.toFixed(2)} MB - approaching 500MB limit!`);
    } else if (process.env.NODE_ENV === 'development') {
      console.info(`💾 Database size: ${sizeInMB.toFixed(2)} MB`);
    }

    const { payload, scheme } = await encryptPersistedData(serialized);
    const storageEnvelope = JSON.stringify({
      version: 2,
      scheme,
      payload,
      savedAt: new Date().toISOString(),
      originalLength: data.length
    });

    // Save to IndexedDB instead of localStorage
    const saveResult = await saveToIndexedDB(storageEnvelope);

    if (!saveResult.success) {
      return saveResult;
    }

    return { success: true, size: sizeInMB, encrypted: scheme !== 'plain' };

  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.quotaExceeded) {
      return {
        success: false,
        error: 'تجاوز حد التخزين! يرجى تصدير البيانات وأرشفة القديمة.',
        quotaExceeded: true
      };
    }
    return { success: false, error: e.message };
  }
}

export async function saveDatabase() {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }

  return new Promise((resolve) => {
    saveTimeout = setTimeout(async () => {
      const result = await saveDatabaseImmediate();
      resolve(result);
    }, 300);
  });
}

/**
 * Get the latest auto backup info (if exists)
 */
export async function getAutoBackupInfo() {
  try {
    const backupResult = await loadBackup();

    if (!backupResult.success || !backupResult.data) {
      return { exists: false };
    }

    const backup = backupResult.data;
    return {
      exists: true,
      timestamp: backup.timestamp,
      size: backup.size,
      date: new Date(backup.timestamp).toLocaleString('ar')
    };
  } catch (e) {
    console.error('Get auto backup info error:', e);
    return { exists: false, error: e.message };
  }
}

/**
 * Delete the auto backup
 */
export async function deleteAutoBackup() {
  try {
    return await deleteBackup();
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Get storage statistics
 */
export async function getStorageStats() {
  return await getStorageInfo();
}

/* ============================================
   CURRENCY HELPERS
   ============================================ */

function toBase(amount, fromCurrency, baseCurrency, exchangeRates) {
  const a = safe(amount, 0);
  if (fromCurrency === baseCurrency) return a;
  
  const rate = exchangeRates[fromCurrency];
  if (!rate) return a;
  
  return round2(a * rate);
}

function fromBase(amount, toCurrency, baseCurrency, exchangeRates) {
  const a = safe(amount, 0);
  if (toCurrency === baseCurrency) return a;
  
  const rate = exchangeRates[toCurrency];
  if (!rate) return a;
  
  return round2(a / rate);
}

export const currencyHelpers = { toBase, fromBase, round2 };

/* ============================================
   CODE GENERATION
   ============================================ */

export function generateSheetCode(metalTypeId, length, width, thickness, gradeId = null, finishId = null, isRemnant = false) {
  if (!db) return '';
  
  try {
    // Get metal abbreviation
    const metalStmt = db.prepare('SELECT abbreviation FROM metal_types WHERE id = ?');
    metalStmt.bind([metalTypeId]);
    let metalAbbr = '';
    if (metalStmt.step()) {
      metalAbbr = metalStmt.getAsObject().abbreviation;
    }
    metalStmt.free();
    
    if (!metalAbbr) return '';
    
    // Add R prefix for remnants: RSS, RST, RAL, etc.
    const prefix = isRemnant ? `R${metalAbbr}` : metalAbbr;
    
    // Get grade name or use 'xx'
    let gradeName = 'xx';
    if (gradeId) {
      const gradeStmt = db.prepare('SELECT name FROM grades WHERE id = ?');
      gradeStmt.bind([gradeId]);
      if (gradeStmt.step()) {
        gradeName = gradeStmt.getAsObject().name || 'xx';
      }
      gradeStmt.free();
    }
    
    // Get finish name or use 'xx'
    let finishName = 'xx';
    if (finishId) {
      const finishStmt = db.prepare('SELECT name_en FROM finishes WHERE id = ?');
      finishStmt.bind([finishId]);
      if (finishStmt.step()) {
        finishName = finishStmt.getAsObject().name_en || 'xx';
      }
      finishStmt.free();
    }
    
    // Format thickness as integer if whole number, otherwise one decimal
    const thk = Number(thickness);
    const thicknessStr = thk % 1 === 0 ? String(Math.round(thk)) : thk.toFixed(1);
    
    // Format: PREFIX-LengthxWidthxThickness-Grade-Finish
    // Example: SS-3000x1500x3-304-2B or RST-3000x1500x3-xx-xx
    return `${prefix}-${length}x${width}x${thicknessStr}-${gradeName}-${finishName}`;
    
  } catch (e) {
    console.error('Generate sheet code error:', e);
    return '';
  }
}

export function generateInvoiceNumber() {
  try {
    const stmt = db.prepare('SELECT invoice_number FROM sales ORDER BY id DESC LIMIT 1');
    
    let lastNumber = 0;
    if (stmt.step()) {
      const row = stmt.getAsObject();
      const lastInvoice = String(row.invoice_number);
      const match = lastInvoice.match(/INV-(\d+)/);
      if (match) {
        lastNumber = parseInt(match[1], 10);
      }
    }
    stmt.free();
    
    const newNumber = lastNumber + 1;
    return `INV-${String(newNumber).padStart(4, '0')}`;
    
  } catch (e) {
    return 'INV-0001';
  }
}

/* ============================================
   DATABASE INITIALIZATION
   ============================================ */

export async function initDatabase() {
  try {
    const SQL = await initSqlJs({
      locateFile: (file) => {
        if (file === 'sql-wasm.wasm') {
          return sqlWasmUrl;
        }
        return `https://sql.js.org/dist/${file}`;
      }
    });

    let saved = null;
    let storageSource = 'none';

    // 1. Try loading from IndexedDB first (new storage method)
    if (isIndexedDBAvailable()) {
      const indexedDBResult = await loadFromIndexedDB();
      if (indexedDBResult.success && indexedDBResult.data) {
        saved = indexedDBResult.data;
        storageSource = 'indexeddb';
        console.info(`📦 Loaded from IndexedDB: ${indexedDBResult.size?.toFixed(2) || '?'} MB`);
      } else {
        // 2. Try migrating from localStorage if IndexedDB is empty
        const localData = localStorage.getItem('metalsheets_database');
        if (localData) {
          console.info('🔄 Migrating from localStorage to IndexedDB...');
          saved = localData;
          storageSource = 'localStorage-migrating';

          // Perform migration in background after database loads
          setTimeout(async () => {
            try {
              await migrateFromLocalStorage();
              console.info('✅ Migration complete - data now stored in IndexedDB');
              console.info('ℹ️  localStorage data kept as backup - you can manually clear it later');
            } catch (migrationErr) {
              console.error('Migration failed:', migrationErr);
            }
          }, 2000);
        }
      }
    } else {
      // Fallback to localStorage if IndexedDB not available
      console.warn('⚠️  IndexedDB not available, falling back to localStorage');
      saved = localStorage.getItem('metalsheets_database');
      storageSource = 'localStorage-fallback';
    }

    if (saved) {
      let serialized = null;
      let storageScheme = 'legacy';
      const trimmed = saved.trim();

      // Attempt to parse new-style storage envelopes first
      if (trimmed.startsWith('{')) {
        try {
          const envelope = JSON.parse(trimmed);
          if (envelope && typeof envelope === 'object' && envelope.payload) {
            const scheme = envelope.scheme || 'plain';
            const decrypted = await decryptPersistedData(envelope.payload, scheme);
            try {
              JSON.parse(decrypted);
              serialized = decrypted;
              storageScheme = scheme;
            } catch (payloadErr) {
              console.warn('Encrypted database payload invalid, recreating:', payloadErr);
              if (storageSource === 'localStorage-fallback') {
                localStorage.removeItem('metalsheets_database');
              }
              await initializeFreshDatabase(SQL);
              return db;
            }
          }
        } catch (metaErr) {
          console.warn('Database metadata parse failed, falling back to legacy path:', metaErr);
        }
      }

      // Legacy plain JSON (initial implementation stored raw arrays)
      if (serialized === null && trimmed.startsWith('[')) {
        try {
          JSON.parse(saved);
          serialized = saved;
          storageScheme = 'legacy-plain';
        } catch (plainErr) {
          console.warn('Legacy plain database parse failed:', plainErr);
        }
      }

      // Legacy AES payload without metadata
      if (serialized === null) {
        try {
          const decrypted = await decryptDataStrict(saved);
          JSON.parse(decrypted);
          serialized = decrypted;
          storageScheme = 'legacy-aes';
        } catch (legacyAesErr) {
          // As a last resort, try XOR deobfuscation (older fallback path)
          try {
            const deobfuscated = deobfuscateData(saved);
            JSON.parse(deobfuscated);
            serialized = deobfuscated;
            storageScheme = 'legacy-xor';
          } catch (legacyXorErr) {
            console.warn('Database corrupted, recreating:', legacyXorErr);
            if (storageSource === 'localStorage-fallback') {
              localStorage.removeItem('metalsheets_database');
            }
            await initializeFreshDatabase(SQL);
            return db;
          }
        }
      }

      try {
        if (!serialized) {
          throw new Error('No valid database payload available');
        }

        const parsed = JSON.parse(serialized);
        if (!Array.isArray(parsed)) {
          throw new Error('Serialized database is not an array buffer');
        }

        db = new SQL.Database(new Uint8Array(parsed));
        const hasTables = db.exec("SELECT name FROM sqlite_master WHERE type='table'");

        if (hasTables.length === 0) {
          throw new Error('No tables found');
        }

        console.info(`✅ Database loaded (${storageSource}, scheme: ${storageScheme})`);

        // Enable critical SQLite pragmas
        db.run('PRAGMA foreign_keys = ON');
        db.run('PRAGMA journal_mode = WAL'); // Better concurrency
        db.run('PRAGMA synchronous = NORMAL'); // Better performance

        // Import schema functions for migrations
        const { runMigrations } = await import('./schema.js');
        runMigrations();

      } catch (e) {
        console.warn('Database corrupted, recreating:', e);
        if (storageSource === 'localStorage-fallback') {
          localStorage.removeItem('metalsheets_database');
        }
        await initializeFreshDatabase(SQL);
        return db;
      }
    } else {
      console.info('🆕 Creating fresh database');
      await initializeFreshDatabase(SQL);
      return db;
    }

    return db;

  } catch (e) {
    console.error('Database initialization failed:', e);
    throw e;
  }
}
