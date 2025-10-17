/**
 * Remnants Repository
 * Data access layer for metal remnants (leftover pieces) management
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';
import db from '../db';

export class RemnantsRepository extends BaseRepository {
  constructor() {
    super('remnants');
  }

  /**
   * Find remnants by batch
   */
  async findByBatch(batchId) {
    try {
      return await this.findBy({ batch_id: batchId });
    } catch (error) {
      logger.error('[Remnants] Error finding by batch', error, { batchId });
      return [];
    }
  }

  /**
   * Find remnants by status
   */
  async findByStatus(status) {
    try {
      return await this.findBy({ status });
    } catch (error) {
      logger.error('[Remnants] Error finding by status', error, { status });
      return [];
    }
  }

  /**
   * Get available remnants (status = 'available')
   */
  async getAvailable() {
    try {
      return await this.findByStatus('available');
    } catch (error) {
      logger.error('[Remnants] Error getting available remnants', error);
      return [];
    }
  }

  /**
   * Get remnant with batch details
   */
  async getWithBatchDetails(remnantId) {
    try {
      const remnant = await this.findById(remnantId);
      if (!remnant) return null;

      const batch = await db.batches.get(remnant.batch_id);
      const metalType = batch ? await db.metal_types.get(batch.metal_type_id) : null;
      const grade = batch ? await db.grades.get(batch.grade_id) : null;
      const finish = batch ? await db.finishes.get(batch.finish_id) : null;

      return {
        ...remnant,
        batch,
        metal_type: metalType,
        grade,
        finish,
      };
    } catch (error) {
      logger.error('[Remnants] Error getting remnant with batch details', error, { remnantId });
      throw error;
    }
  }

  /**
   * Update remnant status
   */
  async updateStatus(remnantId, status) {
    try {
      return await this.update(remnantId, { status });
    } catch (error) {
      logger.error('[Remnants] Error updating status', error, { remnantId, status });
      throw error;
    }
  }

  /**
   * Search remnants by multiple criteria
   */
  async searchRemnants(criteria) {
    try {
      let remnants = await this.findAll();

      // Filter by status
      if (criteria.status) {
        remnants = remnants.filter((r) => r.status === criteria.status);
      }

      // Filter by batch
      if (criteria.batch_id) {
        remnants = remnants.filter((r) => r.batch_id === criteria.batch_id);
      }

      // Filter by minimum weight
      if (criteria.min_weight) {
        remnants = remnants.filter((r) => (r.weight || 0) >= criteria.min_weight);
      }

      // Filter by maximum weight
      if (criteria.max_weight) {
        remnants = remnants.filter((r) => (r.weight || 0) <= criteria.max_weight);
      }

      return remnants;
    } catch (error) {
      logger.error('[Remnants] Error searching remnants', error, criteria);
      return [];
    }
  }
}

export default new RemnantsRepository();
