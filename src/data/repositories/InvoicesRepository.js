/**
 * Invoices Repository
 * Data access layer for invoice/sales management
 */

import { BaseRepository } from './BaseRepository';
import { invoiceSchema, validate } from '../schemas/validation';
import logger from '@services/logger';
import errorHandler from '@services/errorHandler';
import db from '../db';

export class InvoicesRepository extends BaseRepository {
  constructor() {
    super('invoices');
  }

  async create(data) {
    const validation = validate(invoiceSchema, data);
    if (!validation.success) {
      throw errorHandler.createValidationError('بيانات الفاتورة غير صحيحة', {
        errors: validation.errors,
      });
    }
    return super.create(validation.data);
  }

  async update(id, data) {
    const validation = validate(invoiceSchema.partial(), data);
    if (!validation.success) {
      throw errorHandler.createValidationError('بيانات الفاتورة غير صحيحة', {
        errors: validation.errors,
      });
    }
    return super.update(id, validation.data);
  }

  async findByCustomer(customerId) {
    return await this.findBy({ customer_id: customerId });
  }

  async findByStatus(status) {
    return await this.findBy({ status });
  }

  async getInvoiceWithItems(invoiceId) {
    try {
      const invoice = await this.findById(invoiceId);
      const items = await db.invoice_items.where({ invoice_id: invoiceId }).toArray();
      const customer = await db.customers.get(invoice.customer_id);
      return { ...invoice, items, customer };
    } catch (error) {
      logger.error('[Invoices] Error getting invoice with items', error, { invoiceId });
      throw error;
    }
  }
}

export default new InvoicesRepository();
