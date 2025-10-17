/**
 * Grades Repository
 * Data access layer for metal grade management (24K, 18K, 21K, etc.)
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';

export class GradesRepository extends BaseRepository {
  constructor() {
    super('grades');
  }

  /**
   * Find grade by name
   */
  async findByName(name) {
    try {
      return await this.table.where({ name }).first();
    } catch (error) {
      logger.error('[Grades] Error finding by name', error, { name });
      return null;
    }
  }

  /**
   * Get all active grades
   */
  async getActive() {
    try {
      const all = await this.findAll();
      return all.filter((g) => g.is_active !== false);
    } catch (error) {
      logger.error('[Grades] Error getting active grades', error);
      return [];
    }
  }
}

export default new GradesRepository();
