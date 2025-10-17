/**
 * Sheets Repository
 * Data access layer for metal sheet management
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';
import db from '../db';

export class SheetsRepository extends BaseRepository {
  constructor() {
    super('sheets');
  }

  /**
   * Find sheets by batch
   */
  async findByBatch(batchId) {
    try {
      return await this.findBy({ batch_id: batchId });
    } catch (error) {
      logger.error('[Sheets] Error finding by batch', error, { batchId });
      return [];
    }
  }

  /**
   * Find sheets by status
   */
  async findByStatus(status) {
    try {
      return await this.findBy({ status });
    } catch (error) {
      logger.error('[Sheets] Error finding by status', error, { status });
      return [];
    }
  }

  /**
   * Get available sheets (status = 'available')
   */
  async getAvailable() {
    try {
      return await this.findByStatus('available');
    } catch (error) {
      logger.error('[Sheets] Error getting available sheets', error);
      return [];
    }
  }

  /**
   * Get sheet with batch details
   */
  async getWithBatchDetails(sheetId) {
    try {
      const sheet = await this.findById(sheetId);
      if (!sheet) return null;

      const batch = await db.batches.get(sheet.batch_id);
      const metalType = batch ? await db.metal_types.get(batch.metal_type_id) : null;
      const grade = batch ? await db.grades.get(batch.grade_id) : null;
      const finish = batch ? await db.finishes.get(batch.finish_id) : null;

      return {
        ...sheet,
        batch,
        metal_type: metalType,
        grade,
        finish,
      };
    } catch (error) {
      logger.error('[Sheets] Error getting sheet with batch details', error, { sheetId });
      throw error;
    }
  }

  /**
   * Update sheet status
   */
  async updateStatus(sheetId, status) {
    try {
      return await this.update(sheetId, { status });
    } catch (error) {
      logger.error('[Sheets] Error updating status', error, { sheetId, status });
      throw error;
    }
  }
}

export default new SheetsRepository();
