/**
 * Customers Repository
 * Data access layer for customer management
 */

import { BaseRepository } from './BaseRepository';
import { customerSchema, validate } from '../schemas/validation';
import logger from '@services/logger';
import errorHandler from '@services/errorHandler';

export class CustomersRepository extends BaseRepository {
  constructor() {
    super('customers');
  }

  /**
   * Create new customer with validation
   */
  async create(data) {
    // Validate data
    const validation = validate(customerSchema, data);
    if (!validation.success) {
      logger.warn('[Customers] Validation failed', validation.errors);
      throw errorHandler.createValidationError('بيانات العميل غير صحيحة', {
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
   * Update customer with validation
   */
  async update(id, data) {
    // Validate data
    const validation = validate(customerSchema.partial(), data);
    if (!validation.success) {
      logger.warn('[Customers] Validation failed', validation.errors);
      throw errorHandler.createValidationError('بيانات العميل غير صحيحة', {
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
   * Find customer by phone
   */
  async findByPhone(phone) {
    try {
      return await this.table.where({ phone }).first();
    } catch (error) {
      logger.error('[Customers] Error finding by phone', error, { phone });
      return null;
    }
  }

  /**
   * Find customer by name (partial match)
   */
  async findByName(name) {
    try {
      const customers = await this.findAll();
      return customers.filter(c => c.name.toLowerCase().includes(name.toLowerCase()));
    } catch (error) {
      logger.error('[Customers] Error finding by name', error, { name });
      return [];
    }
  }

  /**
   * Get customers with outstanding balance
   */
  async getWithBalance() {
    try {
      const customers = await this.findAll();
      return customers.filter(c => c.balance > 0);
    } catch (error) {
      logger.error('[Customers] Error getting customers with balance', error);
      return [];
    }
  }

  /**
   * Get customer statistics
   */
  async getStatistics(customerId) {
    try {
      const customer = await this.findById(customerId);

      // Get invoices for this customer (will implement when InvoicesRepository is ready)
      // For now, return basic stats
      return {
        customer,
        totalInvoices: 0,
        totalSales: 0,
        totalPaid: 0,
        balance: customer.balance || 0,
      };
    } catch (error) {
      logger.error('[Customers] Error getting statistics', error, { customerId });
      throw error;
    }
  }

  /**
   * Update customer balance
   */
  async updateBalance(customerId, amount, operation = 'add') {
    try {
      const customer = await this.findById(customerId);
      const currentBalance = customer.balance || 0;

      const newBalance =
        operation === 'add' ? currentBalance + amount : currentBalance - amount;

      if (newBalance < 0) {
        throw errorHandler.createBusinessLogicError('لا يمكن أن يكون الرصيد سالباً', {
          customerId,
          currentBalance,
          amount,
        });
      }

      return await this.update(customerId, { balance: newBalance });
    } catch (error) {
      logger.error('[Customers] Error updating balance', error, {
        customerId,
        amount,
        operation,
      });
      throw error;
    }
  }

  /**
   * Search customers by multiple fields
   */
  async search(searchTerm) {
    return super.search(searchTerm, ['name', 'phone', 'email', 'address']);
  }
}

export default new CustomersRepository();
