/**
 * Expenses Repository
 * Data access layer for expense management
 */

import { BaseRepository } from './BaseRepository';
import { expenseSchema, validate } from '../schemas/validation';
import errorHandler from '@services/errorHandler';
import logger from '@services/logger';
import db from '../db';

export class ExpensesRepository extends BaseRepository {
  constructor() {
    super('expenses');
  }

  async create(data) {
    const validation = validate(expenseSchema, data);
    if (!validation.success) {
      throw errorHandler.createValidationError('بيانات المصروف غير صحيحة', {
        errors: validation.errors,
      });
    }
    return super.create(validation.data);
  }

  /**
   * Find expenses by date range
   */
  async findByDateRange(fromDate, toDate) {
    try {
      const all = await this.findAll();
      return all.filter((expense) => {
        if (!expense.expense_date) return false;
        const expenseDate = new Date(expense.expense_date);
        const start = fromDate ? new Date(fromDate) : new Date(0);
        const end = toDate ? new Date(toDate) : new Date();
        return expenseDate >= start && expenseDate <= end;
      });
    } catch (error) {
      logger.error('[Expenses] Error finding by date range', error, { fromDate, toDate });
      return [];
    }
  }

  /**
   * Find expenses by category
   */
  async findByCategory(categoryId) {
    try {
      return await this.findBy({ category_id: categoryId });
    } catch (error) {
      logger.error('[Expenses] Error finding by category', error, { categoryId });
      return [];
    }
  }

  /**
   * Get expenses with category names enriched
   */
  async getWithCategoryNames(fromDate = null, toDate = null) {
    try {
      const expenses = fromDate || toDate
        ? await this.findByDateRange(fromDate, toDate)
        : await this.findAll();

      const categories = await db.expense_categories.toArray();

      return expenses.map((expense) => {
        const category = categories.find((c) => c.id === expense.category_id);
        return {
          ...expense,
          category_name: category?.name_ar || 'غير محدد',
          category_name_en: category?.name_en || null,
        };
      });
    } catch (error) {
      logger.error('[Expenses] Error getting with category names', error);
      return [];
    }
  }

  /**
   * Get expense statistics
   */
  async getStatistics(fromDate = null, toDate = null) {
    try {
      const expenses = await this.getWithCategoryNames(fromDate, toDate);
      const total = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

      const byCategory = {};
      expenses.forEach((exp) => {
        const catName = exp.category_name;
        if (!byCategory[catName]) {
          byCategory[catName] = { count: 0, total: 0 };
        }
        byCategory[catName].count++;
        byCategory[catName].total += exp.amount || 0;
      });

      return {
        total,
        count: expenses.length,
        byCategory,
        averageExpense: expenses.length > 0 ? total / expenses.length : 0,
      };
    } catch (error) {
      logger.error('[Expenses] Error calculating statistics', error);
      return { total: 0, count: 0, byCategory: {}, averageExpense: 0 };
    }
  }
}

export default new ExpensesRepository();
