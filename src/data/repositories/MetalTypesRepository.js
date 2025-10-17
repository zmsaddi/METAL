/**
 * Metal Types Repository
 * Data access layer for metal type management (Gold, Silver, etc.)
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';

export class MetalTypesRepository extends BaseRepository {
  constructor() {
    super('metal_types');
  }

  /**
   * Find metal type by name
   */
  async findByName(name) {
    try {
      return await this.table.where({ name }).first();
    } catch (error) {
      logger.error('[MetalTypes] Error finding by name', error, { name });
      return null;
    }
  }

  /**
   * Get all active metal types
   */
  async getActive() {
    try {
      const all = await this.findAll();
      return all.filter((mt) => mt.is_active !== false);
    } catch (error) {
      logger.error('[MetalTypes] Error getting active metal types', error);
      return [];
    }
  }
}

export default new MetalTypesRepository();
