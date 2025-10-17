/**
 * Finishes Repository
 * Data access layer for metal finish management (Polished, Matte, etc.)
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';

export class FinishesRepository extends BaseRepository {
  constructor() {
    super('finishes');
  }

  /**
   * Find finish by name
   */
  async findByName(name) {
    try {
      return await this.table.where({ name }).first();
    } catch (error) {
      logger.error('[Finishes] Error finding by name', error, { name });
      return null;
    }
  }

  /**
   * Get all active finishes
   */
  async getActive() {
    try {
      const all = await this.findAll();
      return all.filter((f) => f.is_active !== false);
    } catch (error) {
      logger.error('[Finishes] Error getting active finishes', error);
      return [];
    }
  }
}

export default new FinishesRepository();
