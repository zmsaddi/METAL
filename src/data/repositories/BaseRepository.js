/**
 * Base Repository
 * Abstract base class for all repositories with common CRUD operations
 */

import db from '../db';
import logger from '@services/logger';
import errorHandler from '@services/errorHandler';

export class BaseRepository {
  constructor(tableName) {
    this.tableName = tableName;
    this.table = db[tableName];

    if (!this.table) {
      throw new Error(`Table "${tableName}" does not exist in database`);
    }
  }

  /**
   * Find all records
   */
  async findAll() {
    try {
      logger.debug(`[${this.tableName}] Finding all records`);
      const records = await this.table.toArray();
      logger.debug(`[${this.tableName}] Found ${records.length} records`);
      return records;
    } catch (error) {
      logger.error(`[${this.tableName}] Error finding all records`, error);
      throw errorHandler.createDatabaseError('فشل في جلب البيانات', { table: this.tableName });
    }
  }

  /**
   * Find record by ID
   */
  async findById(id) {
    try {
      logger.debug(`[${this.tableName}] Finding record by ID: ${id}`);
      const record = await this.table.get(id);
      if (!record) {
        logger.warn(`[${this.tableName}] Record not found: ${id}`);
        throw errorHandler.createNotFoundError('السجل غير موجود', { table: this.tableName, id });
      }
      return record;
    } catch (error) {
      logger.error(`[${this.tableName}] Error finding record by ID: ${id}`, error);
      throw error;
    }
  }

  /**
   * Find records by criteria
   */
  async findBy(criteria) {
    try {
      logger.debug(`[${this.tableName}] Finding records by criteria`, criteria);
      const records = await this.table.where(criteria).toArray();
      logger.debug(`[${this.tableName}] Found ${records.length} records matching criteria`);
      return records;
    } catch (error) {
      logger.error(`[${this.tableName}] Error finding records by criteria`, error, criteria);
      throw errorHandler.createDatabaseError('فشل في البحث', { table: this.tableName });
    }
  }

  /**
   * Find one record by criteria
   */
  async findOneBy(criteria) {
    try {
      logger.debug(`[${this.tableName}] Finding one record by criteria`, criteria);
      const record = await this.table.where(criteria).first();
      return record || null;
    } catch (error) {
      logger.error(`[${this.tableName}] Error finding one record by criteria`, error, criteria);
      throw errorHandler.createDatabaseError('فشل في البحث', { table: this.tableName });
    }
  }

  /**
   * Create new record
   */
  async create(data) {
    try {
      logger.debug(`[${this.tableName}] Creating new record`, data);

      // Add timestamps
      const record = {
        ...data,
        created_at: data.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const id = await this.table.add(record);
      logger.info(`[${this.tableName}] Record created with ID: ${id}`);

      return await this.findById(id);
    } catch (error) {
      logger.error(`[${this.tableName}] Error creating record`, error, data);
      throw errorHandler.createDatabaseError('فشل في إنشاء السجل', { table: this.tableName });
    }
  }

  /**
   * Update record by ID
   */
  async update(id, data) {
    try {
      logger.debug(`[${this.tableName}] Updating record: ${id}`, data);

      // Check if record exists
      await this.findById(id);

      // Add updated timestamp
      const updateData = {
        ...data,
        updated_at: new Date().toISOString(),
      };

      await this.table.update(id, updateData);
      logger.info(`[${this.tableName}] Record updated: ${id}`);

      return await this.findById(id);
    } catch (error) {
      logger.error(`[${this.tableName}] Error updating record: ${id}`, error, data);
      throw error;
    }
  }

  /**
   * Delete record by ID
   */
  async delete(id) {
    try {
      logger.debug(`[${this.tableName}] Deleting record: ${id}`);

      // Check if record exists
      await this.findById(id);

      await this.table.delete(id);
      logger.info(`[${this.tableName}] Record deleted: ${id}`);

      return true;
    } catch (error) {
      logger.error(`[${this.tableName}] Error deleting record: ${id}`, error);
      throw error;
    }
  }

  /**
   * Bulk create records
   */
  async bulkCreate(records) {
    try {
      logger.debug(`[${this.tableName}] Bulk creating ${records.length} records`);

      const timestamp = new Date().toISOString();
      const recordsWithTimestamps = records.map(record => ({
        ...record,
        created_at: record.created_at || timestamp,
        updated_at: timestamp,
      }));

      const ids = await this.table.bulkAdd(recordsWithTimestamps, { allKeys: true });
      logger.info(`[${this.tableName}] Bulk created ${ids.length} records`);

      return ids;
    } catch (error) {
      logger.error(`[${this.tableName}] Error bulk creating records`, error);
      throw errorHandler.createDatabaseError('فشل في إنشاء السجلات', {
        table: this.tableName,
      });
    }
  }

  /**
   * Count records
   */
  async count(criteria = null) {
    try {
      logger.debug(`[${this.tableName}] Counting records`, criteria);

      const count = criteria
        ? await this.table.where(criteria).count()
        : await this.table.count();

      logger.debug(`[${this.tableName}] Count: ${count}`);
      return count;
    } catch (error) {
      logger.error(`[${this.tableName}] Error counting records`, error, criteria);
      throw errorHandler.createDatabaseError('فشل في عد السجلات', { table: this.tableName });
    }
  }

  /**
   * Paginate records
   */
  async paginate(page = 1, limit = 20, criteria = null) {
    try {
      const offset = (page - 1) * limit;
      logger.debug(`[${this.tableName}] Paginating: page=${page}, limit=${limit}`, criteria);

      let query = criteria ? this.table.where(criteria) : this.table.toCollection();

      const total = await query.count();
      const data = await query.offset(offset).limit(limit).toArray();

      const result = {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      };

      logger.debug(`[${this.tableName}] Paginated results: ${data.length} of ${total} total`);
      return result;
    } catch (error) {
      logger.error(`[${this.tableName}] Error paginating records`, error, {
        page,
        limit,
        criteria,
      });
      throw errorHandler.createDatabaseError('فشل في جلب البيانات', { table: this.tableName });
    }
  }

  /**
   * Search records
   */
  async search(searchTerm, fields = []) {
    try {
      logger.debug(`[${this.tableName}] Searching: "${searchTerm}" in fields:`, fields);

      const records = await this.findAll();
      const searchLower = searchTerm.toLowerCase();

      const filtered = records.filter(record => {
        return fields.some(field => {
          const value = record[field];
          return value && String(value).toLowerCase().includes(searchLower);
        });
      });

      logger.debug(`[${this.tableName}] Search results: ${filtered.length} records`);
      return filtered;
    } catch (error) {
      logger.error(`[${this.tableName}] Error searching records`, error, {
        searchTerm,
        fields,
      });
      throw errorHandler.createDatabaseError('فشل في البحث', { table: this.tableName });
    }
  }

  /**
   * Check if record exists
   */
  async exists(id) {
    try {
      const record = await this.table.get(id);
      return !!record;
    } catch (error) {
      logger.error(`[${this.tableName}] Error checking if record exists: ${id}`, error);
      return false;
    }
  }

  /**
   * Clear all records (DANGEROUS - use with caution)
   */
  async clear() {
    try {
      logger.warn(`[${this.tableName}] Clearing all records`);
      await this.table.clear();
      logger.info(`[${this.tableName}] All records cleared`);
      return true;
    } catch (error) {
      logger.error(`[${this.tableName}] Error clearing records`, error);
      throw errorHandler.createDatabaseError('فشل في مسح البيانات', { table: this.tableName });
    }
  }
}

export default BaseRepository;
