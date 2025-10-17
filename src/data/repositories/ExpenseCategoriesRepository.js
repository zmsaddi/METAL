/**
 * Expense Categories Repository
 * Data access layer for expense category management
 */

import { BaseRepository } from './BaseRepository';
import logger from '@services/logger';

export class ExpenseCategoriesRepository extends BaseRepository {
  constructor() {
    super('expense_categories');
  }

  /**
   * Find category by name
   */
  async findByName(nameAr) {
    try {
      return await this.table.where({ name_ar: nameAr }).first();
    } catch (error) {
      logger.error('[ExpenseCategories] Error finding by name', error, { nameAr });
      return null;
    }
  }

  /**
   * Get all active categories
   */
  async getActive() {
    try {
      const all = await this.findAll();
      return all.filter((cat) => cat.is_active);
    } catch (error) {
      logger.error('[ExpenseCategories] Error getting active categories', error);
      return [];
    }
  }

  /**
   * Toggle category status
   */
  async toggleStatus(categoryId) {
    try {
      const category = await this.findById(categoryId);
      if (!category) {
        throw new Error('Category not found');
      }
      return await this.update(categoryId, { is_active: !category.is_active });
    } catch (error) {
      logger.error('[ExpenseCategories] Error toggling status', error, { categoryId });
      throw error;
    }
  }
}

export default new ExpenseCategoriesRepository();
