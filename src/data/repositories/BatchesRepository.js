/**
 * Batches Repository
 * Data access layer for batch/inventory management
 */

import { BaseRepository } from './BaseRepository';
import { batchSchema, validate } from '../schemas/validation';
import logger from '@services/logger';
import errorHandler from '@services/errorHandler';
import db from '../db';

export class BatchesRepository extends BaseRepository {
  constructor() {
    super('batches');
  }

  /**
   * Create new batch with validation
   */
  async create(data) {
    // Validate data
    const validation = validate(batchSchema, data);
    if (!validation.success) {
      logger.warn('[Batches] Validation failed', validation.errors);
      throw errorHandler.createValidationError('بيانات الدفعة غير صحيحة', {
        errors: validation.errors,
      });
    }

    return super.create(validation.data);
  }

  /**
   * Update batch with validation
   */
  async update(id, data) {
    // Validate data
    const validation = validate(batchSchema.partial(), data);
    if (!validation.success) {
      logger.warn('[Batches] Validation failed', validation.errors);
      throw errorHandler.createValidationError('بيانات الدفعة غير صحيحة', {
        errors: validation.errors,
      });
    }

    return super.update(id, validation.data);
  }

  /**
   * Find batches by supplier
   */
  async findBySupplier(supplierId) {
    try {
      return await this.findBy({ supplier_id: supplierId });
    } catch (error) {
      logger.error('[Batches] Error finding by supplier', error, { supplierId });
      return [];
    }
  }

  /**
   * Find batches by metal type
   */
  async findByMetalType(metalTypeId) {
    try {
      return await this.findBy({ metal_type_id: metalTypeId });
    } catch (error) {
      logger.error('[Batches] Error finding by metal type', error, { metalTypeId });
      return [];
    }
  }

  /**
   * Find batches by date range
   */
  async findByDateRange(startDate, endDate) {
    try {
      const batches = await this.findAll();
      return batches.filter(b => {
        const purchaseDate = new Date(b.purchase_date);
        return purchaseDate >= new Date(startDate) && purchaseDate <= new Date(endDate);
      });
    } catch (error) {
      logger.error('[Batches] Error finding by date range', error, { startDate, endDate });
      return [];
    }
  }

  /**
   * Get batch with related data (metal type, grade, finish, supplier)
   */
  async getBatchWithDetails(batchId) {
    try {
      const batch = await this.findById(batchId);

      // Get related data
      const [metalType, grade, finish, supplier] = await Promise.all([
        db.metal_types.get(batch.metal_type_id),
        db.grades.get(batch.grade_id),
        db.finishes.get(batch.finish_id),
        db.suppliers.get(batch.supplier_id),
      ]);

      return {
        ...batch,
        metal_type: metalType,
        grade,
        finish,
        supplier,
      };
    } catch (error) {
      logger.error('[Batches] Error getting batch with details', error, { batchId });
      throw error;
    }
  }

  /**
   * Get batch statistics (sheets, remnants, etc.)
   */
  async getBatchStatistics(batchId) {
    try {
      const batch = await this.findById(batchId);

      // Get sheets for this batch
      const sheets = await db.sheets.where({ batch_id: batchId }).toArray();
      const remnants = await db.remnants.where({ batch_id: batchId }).toArray();

      const availableSheets = sheets.filter(s => s.status === 'available').length;
      const soldSheets = sheets.filter(s => s.status === 'sold').length;
      const availableRemnants = remnants.filter(r => r.status === 'available').length;
      const soldRemnants = remnants.filter(r => r.status === 'sold').length;

      const totalSheetsWeight = sheets.reduce((sum, s) => sum + (s.weight || 0), 0);
      const totalRemnantsWeight = remnants.reduce((sum, r) => sum + (r.weight || 0), 0);

      return {
        batch,
        totalSheets: sheets.length,
        availableSheets,
        soldSheets,
        totalRemnants: remnants.length,
        availableRemnants,
        soldRemnants,
        totalSheetsWeight,
        totalRemnantsWeight,
        totalWeight: batch.total_weight || 0,
      };
    } catch (error) {
      logger.error('[Batches] Error getting batch statistics', error, { batchId });
      throw error;
    }
  }

  /**
   * Search batches by multiple criteria
   */
  async searchBatches(criteria) {
    try {
      let batches = await this.findAll();

      // Filter by supplier
      if (criteria.supplier_id) {
        batches = batches.filter(b => b.supplier_id === criteria.supplier_id);
      }

      // Filter by metal type
      if (criteria.metal_type_id) {
        batches = batches.filter(b => b.metal_type_id === criteria.metal_type_id);
      }

      // Filter by grade
      if (criteria.grade_id) {
        batches = batches.filter(b => b.grade_id === criteria.grade_id);
      }

      // Filter by finish
      if (criteria.finish_id) {
        batches = batches.filter(b => b.finish_id === criteria.finish_id);
      }

      // Filter by date range
      if (criteria.start_date && criteria.end_date) {
        batches = batches.filter(b => {
          const purchaseDate = new Date(b.purchase_date);
          return (
            purchaseDate >= new Date(criteria.start_date) &&
            purchaseDate <= new Date(criteria.end_date)
          );
        });
      }

      return batches;
    } catch (error) {
      logger.error('[Batches] Error searching batches', error, criteria);
      return [];
    }
  }

  /**
   * Get inventory summary
   */
  async getInventorySummary() {
    try {
      const batches = await this.findAll();
      const totalBatches = batches.length;
      const totalWeight = batches.reduce((sum, b) => sum + (b.total_weight || 0), 0);
      const totalValue = batches.reduce((sum, b) => sum + (b.total_price || 0), 0);

      return {
        totalBatches,
        totalWeight,
        totalValue,
        averagePrice: totalBatches > 0 ? totalValue / totalBatches : 0,
      };
    } catch (error) {
      logger.error('[Batches] Error getting inventory summary', error);
      return {
        totalBatches: 0,
        totalWeight: 0,
        totalValue: 0,
        averagePrice: 0,
      };
    }
  }
}

export default new BatchesRepository();
