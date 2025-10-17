/**
 * Invoice Items Repository
 * Data access layer for invoice line items management
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';

export class InvoiceItemsRepository extends BaseRepository {
  constructor() {
    super('invoice_items');
  }

  /**
   * Find invoice items by invoice
   */
  async findByInvoice(invoiceId) {
    try {
      return await this.findBy({ invoice_id: invoiceId });
    } catch (error) {
      logger.error('[InvoiceItems] Error finding by invoice', error, { invoiceId });
      return [];
    }
  }

  /**
   * Find invoice items by sheet
   */
  async findBySheet(sheetId) {
    try {
      return await this.findBy({ sheet_id: sheetId });
    } catch (error) {
      logger.error('[InvoiceItems] Error finding by sheet', error, { sheetId });
      return [];
    }
  }

  /**
   * Find invoice items by remnant
   */
  async findByRemnant(remnantId) {
    try {
      return await this.findBy({ remnant_id: remnantId });
    } catch (error) {
      logger.error('[InvoiceItems] Error finding by remnant', error, { remnantId });
      return [];
    }
  }

  /**
   * Delete all items for an invoice
   */
  async deleteByInvoice(invoiceId) {
    try {
      const items = await this.findByInvoice(invoiceId);
      await Promise.all(items.map((item) => this.delete(item.id)));
      logger.info('[InvoiceItems] Deleted items for invoice', { invoiceId, count: items.length });
      return items.length;
    } catch (error) {
      logger.error('[InvoiceItems] Error deleting by invoice', error, { invoiceId });
      throw error;
    }
  }
}

export default new InvoiceItemsRepository();
