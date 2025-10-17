/**
 * Error Handler Service
 * Centralized error handling with user-friendly messages
 */

import logger from '../logger';

/**
 * Error Types
 */
export const ErrorTypes = {
  DATABASE: 'DATABASE_ERROR',
  VALIDATION: 'VALIDATION_ERROR',
  AUTHENTICATION: 'AUTH_ERROR',
  NETWORK: 'NETWORK_ERROR',
  PERMISSION: 'PERMISSION_ERROR',
  NOT_FOUND: 'NOT_FOUND_ERROR',
  BUSINESS_LOGIC: 'BUSINESS_LOGIC_ERROR',
  UNKNOWN: 'UNKNOWN_ERROR',
};

/**
 * Custom Application Error
 */
export class AppError extends Error {
  constructor(message, type = ErrorTypes.UNKNOWN, details = {}) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Error Handler Class
 */
class ErrorHandler {
  constructor() {
    this.errorMessages = {
      [ErrorTypes.DATABASE]: 'حدث خطأ في قاعدة البيانات',
      [ErrorTypes.VALIDATION]: 'البيانات المدخلة غير صحيحة',
      [ErrorTypes.AUTHENTICATION]: 'خطأ في المصادقة',
      [ErrorTypes.NETWORK]: 'خطأ في الاتصال بالشبكة',
      [ErrorTypes.PERMISSION]: 'ليس لديك صلاحية لهذه العملية',
      [ErrorTypes.NOT_FOUND]: 'العنصر المطلوب غير موجود',
      [ErrorTypes.BUSINESS_LOGIC]: 'خطأ في العملية',
      [ErrorTypes.UNKNOWN]: 'حدث خطأ غير متوقع',
    };
  }

  /**
   * Get user-friendly error message
   */
  getUserMessage(error) {
    if (error instanceof AppError) {
      return error.message || this.errorMessages[error.type];
    }

    // Network errors
    if (error.name === 'NetworkError' || error.message.includes('network')) {
      return this.errorMessages[ErrorTypes.NETWORK];
    }

    // Database errors
    if (
      error.name === 'DatabaseError' ||
      error.message.includes('database') ||
      error.message.includes('IndexedDB')
    ) {
      return this.errorMessages[ErrorTypes.DATABASE];
    }

    // Default message
    return this.errorMessages[ErrorTypes.UNKNOWN];
  }

  /**
   * Handle error with logging and user notification
   */
  handle(error, context = {}) {
    // Log error
    logger.error('Error occurred', error, context);

    // Get user-friendly message
    const userMessage = this.getUserMessage(error);

    // Return error details
    return {
      userMessage,
      technicalMessage: error.message,
      type: error.type || ErrorTypes.UNKNOWN,
      details: error.details || {},
      timestamp: error.timestamp || new Date().toISOString(),
    };
  }

  /**
   * Create specific error types
   */
  createDatabaseError(message, details = {}) {
    return new AppError(message, ErrorTypes.DATABASE, details);
  }

  createValidationError(message, details = {}) {
    return new AppError(message, ErrorTypes.VALIDATION, details);
  }

  createAuthError(message, details = {}) {
    return new AppError(message, ErrorTypes.AUTHENTICATION, details);
  }

  createNotFoundError(message, details = {}) {
    return new AppError(message, ErrorTypes.NOT_FOUND, details);
  }

  createBusinessLogicError(message, details = {}) {
    return new AppError(message, ErrorTypes.BUSINESS_LOGIC, details);
  }

  /**
   * Wrap async function with error handling
   */
  wrapAsync(fn) {
    return async (...args) => {
      try {
        return await fn(...args);
      } catch (error) {
        throw this.handle(error);
      }
    };
  }
}

// Singleton instance
const errorHandler = new ErrorHandler();

export default errorHandler;
