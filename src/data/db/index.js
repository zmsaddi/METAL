/**
 * Dexie Database Configuration
 * IndexedDB wrapper with schema definitions
 */

import Dexie from 'dexie';
import logger from '@services/logger';

// Create database instance
export const db = new Dexie('MetalSheetsDB');

// Define schema
db.version(1).stores({
  // User Management
  users: '++id, username, email, role',

  // Customer Management
  customers: '++id, name, phone, email, address, balance, created_at',

  // Supplier Management
  suppliers: '++id, name, phone, email, address, balance, created_at',

  // Metal Types
  metal_types: '++id, name, category',
  grades: '++id, name, metal_type_id',
  finishes: '++id, name',

  // Inventory - Batches
  batches: '++id, metal_type_id, grade_id, finish_id, supplier_id, purchase_date, quantity, total_weight',

  // Inventory - Sheets
  sheets: '++id, batch_id, sheet_number, thickness, width, length, weight, price, status',

  // Inventory - Remnants
  remnants: '++id, batch_id, sheet_id, thickness, width, length, weight, price, status, created_at',

  // Inventory - Movements
  movements: '++id, batch_id, sheet_id, type, quantity, weight, reference_id, date, notes',

  // Sales - Invoices
  invoices: '++id, customer_id, invoice_number, invoice_date, total_amount, paid_amount, status, created_at',

  // Sales - Invoice Items
  invoice_items: '++id, invoice_id, item_type, item_id, quantity, weight, unit_price, total_price',

  // Expenses
  expenses: '++id, category_id, amount, description, expense_date, created_at',
  expense_categories: '++id, name_ar, name_en, is_active',

  // Payments
  payments: '++id, customer_id, supplier_id, payment_type, amount, payment_date, payment_method, reference, notes, created_at',

  // Payment Methods
  payment_methods: '++id, name, name_ar, active',

  // Currencies
  currencies: '++id, code, name, symbol, rate',

  // Service Types
  service_types: '++id, name_ar, name_en, is_active',

  // Settings
  settings: 'key, value',

  // Company Profile
  company_profile: 'id, company_name',

  // Audit Log
  audit_log: '++id, user_id, action, table_name, record_id, old_value, new_value, timestamp',
});

// Indexes for better query performance
db.version(2).stores({
  customers: '++id, name, phone, email, created_at, [name+phone]',
  suppliers: '++id, name, phone, email, created_at, [name+phone]',
  batches: '++id, metal_type_id, supplier_id, purchase_date, [metal_type_id+grade_id]',
  sheets: '++id, batch_id, status, [batch_id+status]',
  remnants: '++id, batch_id, sheet_id, status, created_at, [batch_id+status]',
  invoices: '++id, customer_id, invoice_date, status, [customer_id+status], [invoice_date+status]',
  payments: '++id, customer_id, supplier_id, payment_date, payment_type, [customer_id+payment_date]',
  expenses: '++id, category, expense_date, [category+expense_date]',
});

// Version 3: Add expense_categories table
db.version(3).stores({
  customers: '++id, name, phone, email, created_at, [name+phone]',
  suppliers: '++id, name, phone, email, created_at, [name+phone]',
  batches: '++id, metal_type_id, supplier_id, purchase_date, [metal_type_id+grade_id]',
  sheets: '++id, batch_id, status, [batch_id+status]',
  remnants: '++id, batch_id, sheet_id, status, created_at, [batch_id+status]',
  invoices: '++id, customer_id, invoice_date, status, [customer_id+status], [invoice_date+status]',
  payments: '++id, customer_id, supplier_id, payment_date, payment_type, [customer_id+payment_date]',
  expenses: '++id, category_id, expense_date, [category_id+expense_date]',
  expense_categories: '++id, name_ar, is_active',
}).upgrade(async tx => {
  // Add default expense categories on upgrade
  await tx.table('expense_categories').bulkAdd([
    { name_ar: 'رواتب', name_en: 'Salaries', is_active: true },
    { name_ar: 'إيجار', name_en: 'Rent', is_active: true },
    { name_ar: 'كهرباء', name_en: 'Electricity', is_active: true },
    { name_ar: 'ماء', name_en: 'Water', is_active: true },
    { name_ar: 'صيانة', name_en: 'Maintenance', is_active: true },
    { name_ar: 'نقل', name_en: 'Transportation', is_active: true },
    { name_ar: 'أخرى', name_en: 'Other', is_active: true },
  ]);
});

// Version 4: Enhanced currency system with primary/secondary support
db.version(4).stores({
  customers: '++id, name, phone, email, created_at, [name+phone]',
  suppliers: '++id, name, phone, email, created_at, [name+phone]',
  batches: '++id, metal_type_id, supplier_id, purchase_date, [metal_type_id+grade_id]',
  sheets: '++id, batch_id, status, [batch_id+status]',
  remnants: '++id, batch_id, sheet_id, status, created_at, [batch_id+status]',
  invoices: '++id, customer_id, invoice_date, status, [customer_id+status], [invoice_date+status]',
  payments: '++id, customer_id, supplier_id, payment_date, payment_type, [customer_id+payment_date]',
  expenses: '++id, category_id, expense_date, [category_id+expense_date]',
  expense_categories: '++id, name_ar, is_active',
  currencies: '++id, code, is_primary, is_active',
}).upgrade(async tx => {
  // Update existing currencies to have new fields
  const currencies = await tx.table('currencies').toArray();

  for (const currency of currencies) {
    await tx.table('currencies').update(currency.id, {
      is_primary: currency.code === 'USD' ? 1 : 0, // USD is primary
      is_active: 1,
      name_ar: currency.name || currency.code,
      name_en: currency.name_en || null,
      exchange_rate: currency.rate || currency.exchange_rate || 1
    });
  }

  // Add USD as PRIMARY currency if not exists
  const usdExists = currencies.some(c => c.code === 'USD');
  if (!usdExists) {
    await tx.table('currencies').add({
      code: 'USD',
      name_ar: 'دولار أمريكي',
      name_en: 'US Dollar',
      symbol: '$',
      exchange_rate: 1, // Primary currency always has rate 1
      is_primary: 1,
      is_active: 1,
      created_at: new Date().toISOString(),
      created_by: 'system'
    });
  }

  // Add SYP as default secondary currency if not exists
  const sypExists = currencies.some(c => c.code === 'SYP');
  if (!sypExists) {
    await tx.table('currencies').add({
      code: 'SYP',
      name_ar: 'ليرة سورية',
      name_en: 'Syrian Pound',
      symbol: 'ل.س',
      exchange_rate: 0.000067, // 1 SYP = 0.000067 USD (or 1 USD = ~15000 SYP)
      is_primary: 0,
      is_active: 1,
      created_at: new Date().toISOString(),
      created_by: 'system'
    });
  }

  // Add IQD as secondary currency if not exists
  const iqdExists = currencies.some(c => c.code === 'IQD');
  if (!iqdExists) {
    await tx.table('currencies').add({
      code: 'IQD',
      name_ar: 'دينار عراقي',
      name_en: 'Iraqi Dinar',
      symbol: 'د.ع',
      exchange_rate: 0.00076, // 1 IQD = 0.00076 USD (1 USD = ~1310 IQD)
      is_primary: 0,
      is_active: 0, // Inactive by default, user can activate
      created_at: new Date().toISOString(),
      created_by: 'system'
    });
  }
});

// Encryption key (should be env variable in production)
const ENCRYPTION_KEY = import.meta.env.VITE_ENCRYPTION_KEY || 'default-key-change-in-production';

// Encryption utilities (using Web Crypto API)
export const encrypt = async text => {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const key = await getKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);

    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encrypted), iv.length);

    // Convert to base64
    return btoa(String.fromCharCode(...combined));
  } catch (error) {
    logger.error('Encryption error:', error);
    return text; // Fallback to plain text if encryption fails
  }
};

export const decrypt = async encryptedText => {
  try {
    // Decode from base64
    const combined = Uint8Array.from(atob(encryptedText), c => c.charCodeAt(0));

    // Extract IV and encrypted data
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);

    const key = await getKey();
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    logger.error('Decryption error:', error);
    return encryptedText; // Fallback to encrypted text if decryption fails
  }
};

// Get encryption key
const getKey = async () => {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(ENCRYPTION_KEY.padEnd(32, '0').substring(0, 32));
  return crypto.subtle.importKey('raw', keyData, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
};

// Initialize database with default data
export const initializeDatabase = async () => {
  try {
    // Check if already initialized
    const settingsCount = await db.settings.count();
    if (settingsCount > 0) {
      logger.info('Database already initialized');
      return;
    }

    logger.info('Initializing database...');

    // Add default settings
    await db.settings.bulkAdd([
      { key: 'company_name', value: 'شركة الصفائح المعدنية' },
      { key: 'company_phone', value: '' },
      { key: 'company_email', value: '' },
      { key: 'company_address', value: '' },
      { key: 'currency', value: 'IQD' },
      { key: 'tax_rate', value: '0' },
      { key: 'invoice_prefix', value: 'INV' },
      { key: 'auto_save_enabled', value: 'true' },
      { key: 'session_timeout', value: '600000' },
    ]);

    // Add default payment methods
    await db.payment_methods.bulkAdd([
      { name: 'نقداً', active: true },
      { name: 'شيك', active: true },
      { name: 'حوالة', active: true },
      { name: 'بطاقة', active: true },
    ]);

    // Add default currency
    await db.currencies.add({
      code: 'IQD',
      name: 'دينار عراقي',
      symbol: 'IQD',
      rate: 1,
    });

    // Add default expense categories
    await db.expense_categories.bulkAdd([
      { name_ar: 'رواتب', name_en: 'Salaries', is_active: true },
      { name_ar: 'إيجار', name_en: 'Rent', is_active: true },
      { name_ar: 'كهرباء', name_en: 'Electricity', is_active: true },
      { name_ar: 'ماء', name_en: 'Water', is_active: true },
      { name_ar: 'صيانة', name_en: 'Maintenance', is_active: true },
      { name_ar: 'نقل', name_en: 'Transportation', is_active: true },
      { name_ar: 'أخرى', name_en: 'Other', is_active: true },
    ]);

    // Add default admin user with empty password (for initial setup)
    await db.users.add({
      username: 'admin',
      password_hash: '', // Empty password for initial setup
      display_name: 'المدير',
      email: 'admin@metalsheets.com',
      role: 'admin',
      is_active: 1, // ACTIVE
      created_at: new Date().toISOString(),
      created_by: 'system',
    });

    // Add default company profile
    await db.company_profile.add({
      id: 1,
      company_name: 'شركة الصفائح المعدنية',
      company_name_en: 'Metal Sheets Company',
      address: '',
      phone: '',
      email: '',
      website: '',
      tax_number: '',
      logo_base64: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Database initialization error:', error);
  }
};

// Export database instance
export default db;
