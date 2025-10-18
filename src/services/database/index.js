// src/services/database/index.js
// Main database entry point - exports everything from all modules

/* ============================================
   STORAGE (IndexedDB)
   ============================================ */
export {
  saveToIndexedDB,
  loadFromIndexedDB,
  deleteFromIndexedDB,
  isIndexedDBAvailable,
  migrateFromLocalStorage,
  getStorageInfo,
  saveBackup,
  loadBackup,
  deleteBackup,
  clearAllIndexedDB
} from '../storage/indexedDBStorage.js';

/* ============================================
   COMPANY PROFILE
   ============================================ */
export {
  getCompanyProfile,
  updateCompanyProfile
} from './profile.js';

/* ============================================
   CURRENCIES
   ============================================ */
export {
  getPrimaryCurrency,
  getSecondaryCurrency,
  getBaseCurrencyInfo,
  convertCurrency,
  formatCurrencyAmount,
  getCurrencies,
  addCurrency,
  updateCurrency,
  setPrimaryCurrency
} from './currencies.js';

/* ============================================
   PAYMENT METHODS
   ============================================ */
export {
  getPaymentMethods,
  getPaymentMethodsForUI,
  addPaymentMethod,
  updatePaymentMethod
} from './paymentMethods.js';

/* ============================================
   SERVICES
   ============================================ */
export {
  getServiceTypes,
  addServiceType,
  updateServiceType
} from './services.js';

/* ============================================
   METAL TYPES, GRADES, FINISHES
   ============================================ */
export {
  getMetalTypes,
  addMetalType,
  updateMetalType,
  getGrades,
  addGrade,
  updateGrade,
  getFinishes,
  addFinish,
  updateFinish
} from './metalTypes.js';

/* ============================================
   CUSTOMERS (Using Dexie Repositories)
   ============================================ */
import customersRepo from '@data/repositories/CustomersRepository';
export const getCustomers = () => customersRepo.findAll();
export const addCustomer = (data) => customersRepo.create(data);
export const updateCustomer = (id, data) => customersRepo.update(id, data);
export const deleteCustomer = (id) => customersRepo.delete(id);

/* ============================================
   SUPPLIERS (Using Dexie Repositories)
   ============================================ */
import suppliersRepo from '@data/repositories/SuppliersRepository';
import paymentsRepo from '@data/repositories/PaymentsRepository';
export const getSuppliers = () => suppliersRepo.findAll();
export const addSupplier = (data) => suppliersRepo.create(data);
export const updateSupplier = (id, data) => suppliersRepo.update(id, data);
export const deleteSupplier = (id) => suppliersRepo.delete(id);
export const addSupplierPayment = async (data) => {
  const payment = await paymentsRepo.create({ ...data, payment_type: 'supplier' });
  // Update supplier balance
  await suppliersRepo.updateBalance(data.supplier_id, data.amount, 'subtract');
  return payment;
};
export const getSupplierPayments = (supplierId) => {
  return paymentsRepo.table.where({ supplier_id: supplierId, payment_type: 'supplier' }).toArray();
};
export const getSupplierBalance = async (supplierId) => {
  const supplier = await suppliersRepo.findById(supplierId);
  return supplier?.balance || 0;
};
export const getAllSuppliersWithBalances = async () => {
  const suppliers = await suppliersRepo.findAll();
  return suppliers.map(s => ({ ...s, balance: s.balance || 0 }));
};

/* ============================================
   INVENTORY - SHEETS & BATCHES (Using Dexie Repositories)
   ============================================ */
import sheetsRepo from '@data/repositories/SheetsRepository';
import batchesRepo from '@data/repositories/BatchesRepository';
export const getAllSheets = () => sheetsRepo.findAll();
export const addSheetWithBatch = async (sheetData, batchData) => {
  const batch = await batchesRepo.create(batchData);
  const sheet = await sheetsRepo.create({ ...sheetData, batch_id: batch.id });
  return sheet;
};
export const getBatchesBySheetId = (sheetId) => batchesRepo.table.where({ sheet_id: sheetId }).toArray();
export const getBatchById = (id) => batchesRepo.findById(id);
export const addBatchToSheet = (data) => batchesRepo.create(data);
export const updateBatch = (id, data) => batchesRepo.update(id, data);
export const pruneEmptyBatches = async () => {
  const batches = await batchesRepo.findAll();
  const emptyBatches = batches.filter(b => !b.sheets || b.sheets.length === 0);
  for (const batch of emptyBatches) {
    await batchesRepo.delete(batch.id);
  }
  return { deleted: emptyBatches.length };
};
export const recordInventoryMovement = (data) => {
  // Stub for now - implement inventory movements later
  return Promise.resolve({ success: true });
};

/* ============================================
   SALES (Using Dexie Repositories)
   ============================================ */
import invoicesRepo from '@data/repositories/InvoicesRepository';
export const getAllSales = () => invoicesRepo.findAll();
export const getSaleById = (id) => invoicesRepo.findById(id);
export const processSale = (data) => invoicesRepo.create(data);
export const deleteSale = (id) => invoicesRepo.delete(id);

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */
export const generateSheetCode = (metalType, grade, finish) => {
  const prefix = metalType?.abbreviation || 'MT';
  const gradeCode = grade?.code || 'G';
  const finishCode = finish?.code || 'F';
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${gradeCode}-${finishCode}-${timestamp}`;
};

export const generateInvoiceNumber = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const timestamp = Date.now().toString().slice(-6);
  return `INV-${year}${month}-${timestamp}`;
};

/* ============================================
   USER MANAGEMENT & AUTHENTICATION
   ============================================ */
export {
  getAllUsers,
  getUserById,
  getUserByUsername,
  authenticateUser,
  addUser,
  updateUser,
  changeUserPassword,
  deleteUser,
  hashPassword,
  verifyPassword
} from './users.js';
