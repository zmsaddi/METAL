/**
 * Payments Repository
 * Data access layer for payment management
 */

import { BaseRepository } from './BaseRepository';
import { paymentSchema, validate } from '../schemas/validation';
import errorHandler from '@services/errorHandler';

export class PaymentsRepository extends BaseRepository {
  constructor() {
    super('payments');
  }

  async create(data) {
    const validation = validate(paymentSchema, data);
    if (!validation.success) {
      throw errorHandler.createValidationError('بيانات الدفعة غير صحيحة', {
        errors: validation.errors,
      });
    }
    return super.create(validation.data);
  }

  async findByCustomer(customerId) {
    return await this.findBy({ customer_id: customerId });
  }

  async findBySupplier(supplierId) {
    return await this.findBy({ supplier_id: supplierId });
  }

  async findByType(paymentType) {
    return await this.findBy({ payment_type: paymentType });
  }

  async findAllCustomerPayments() {
    const all = await this.findAll();
    return all.filter((p) => p.customer_id != null);
  }

  async findAllSupplierPayments() {
    const all = await this.findAll();
    return all.filter((p) => p.supplier_id != null);
  }
}

export default new PaymentsRepository();
