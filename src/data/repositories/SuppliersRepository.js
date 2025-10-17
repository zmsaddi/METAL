/**
 * Suppliers Repository
 * Data access layer for supplier management
 */

import { BaseRepository } from './BaseRepository';
import { supplierSchema, validate } from '../schemas/validation';
import logger from '@services/logger';
import errorHandler from '@services/errorHandler';

export class SuppliersRepository extends BaseRepository {
  constructor() {
    super('suppliers');
  }

  /**
   * Create new supplier with validation
   */
  async create(data) {
    // Validate data
    const validation = validate(supplierSchema, data);
    if (!validation.success) {
      logger.warn('[Suppliers] Validation failed', validation.errors);
      throw errorHandler.createValidationError('بيانات المورد غير صحيحة', {
        errors: validation.errors,
      });
    }

    // Check for duplicate phone
    const existing = await this.findByPhone(data.phone);
    if (existing) {
      throw errorHandler.createBusinessLogicError('رقم الهاتف موجود مسبقاً', {
        phone: data.phone,
      });
    }

    return super.create(validation.data);
  }

  /**
   * Update supplier with validation
   */
  async update(id, data) {
    // Validate data
    const validation = validate(supplierSchema.partial(), data);
    if (!validation.success) {
      logger.warn('[Suppliers] Validation failed', validation.errors);
      throw errorHandler.createValidationError('بيانات المورد غير صحيحة', {
        errors: validation.errors,
      });
    }

    // Check for duplicate phone (if phone is being updated)
    if (data.phone) {
      const existing = await this.findByPhone(data.phone);
      if (existing && existing.id !== id) {
        throw errorHandler.createBusinessLogicError('رقم الهاتف موجود مسبقاً', {
          phone: data.phone,
        });
      }
    }

    return super.update(id, validation.data);
  }

  /**
   * Find supplier by phone
   */
  async findByPhone(phone) {
    try {
      return await this.table.where({ phone }).first();
    } catch (error) {
      logger.error('[Suppliers] Error finding by phone', error, { phone });
      return null;
    }
  }

  /**
   * Find supplier by name (partial match)
   */
  async findByName(name) {
    try {
      const suppliers = await this.findAll();
      return suppliers.filter(s => s.name.toLowerCase().includes(name.toLowerCase()));
    } catch (error) {
      logger.error('[Suppliers] Error finding by name', error, { name });
      return [];
    }
  }

  /**
   * Get suppliers with outstanding balance
   */
  async getWithBalance() {
    try {
      const suppliers = await this.findAll();
      return suppliers.filter(s => s.balance > 0);
    } catch (error) {
      logger.error('[Suppliers] Error getting suppliers with balance', error);
      return [];
    }
  }

  /**
   * Get supplier statistics
   */
  async getStatistics(supplierId) {
    try {
      const supplier = await this.findById(supplierId);

      // Get batches from this supplier (will implement when BatchesRepository is ready)
      // For now, return basic stats
      return {
        supplier,
        totalBatches: 0,
        totalPurchases: 0,
        totalPaid: 0,
        balance: supplier.balance || 0,
      };
    } catch (error) {
      logger.error('[Suppliers] Error getting statistics', error, { supplierId });
      throw error;
    }
  }

  /**
   * Update supplier balance
   */
  async updateBalance(supplierId, amount, operation = 'add') {
    try {
      const supplier = await this.findById(supplierId);
      const currentBalance = supplier.balance || 0;

      const newBalance =
        operation === 'add' ? currentBalance + amount : currentBalance - amount;

      if (newBalance < 0) {
        throw errorHandler.createBusinessLogicError('لا يمكن أن يكون الرصيد سالباً', {
          supplierId,
          currentBalance,
          amount,
        });
      }

      return await this.update(supplierId, { balance: newBalance });
    } catch (error) {
      logger.error('[Suppliers] Error updating balance', error, {
        supplierId,
        amount,
        operation,
      });
      throw error;
    }
  }

  /**
   * Search suppliers by multiple fields
   */
  async search(searchTerm) {
    return super.search(searchTerm, ['name', 'phone', 'email', 'address']);
  }
}

export default new SuppliersRepository();
