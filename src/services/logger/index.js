/**
 * Logger Service
 * Centralized logging utility with levels and formatting
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4,
};

class Logger {
  constructor() {
    this.level =
      LOG_LEVELS[import.meta.env.VITE_LOG_LEVEL?.toUpperCase()] || LOG_LEVELS.INFO;
    this.isDevelopment = import.meta.env.DEV;
  }

  /**
   * Format log message with timestamp and context
   */
  formatMessage(level, message, context = {}) {
    const timestamp = new Date().toISOString();
    const contextStr = Object.keys(context).length > 0 ? JSON.stringify(context) : '';
    return `[${timestamp}] [${level}] ${message} ${contextStr}`;
  }

  /**
   * Debug level logging
   */
  debug(message, context = {}) {
    if (this.level <= LOG_LEVELS.DEBUG) {
      console.debug(this.formatMessage('DEBUG', message, context));
    }
  }

  /**
   * Info level logging
   */
  info(message, context = {}) {
    if (this.level <= LOG_LEVELS.INFO) {
      console.info(this.formatMessage('INFO', message, context));
    }
  }

  /**
   * Warning level logging
   */
  warn(message, context = {}) {
    if (this.level <= LOG_LEVELS.WARN) {
      console.warn(this.formatMessage('WARN', message, context));
    }
  }

  /**
   * Error level logging
   */
  error(message, error = null, context = {}) {
    if (this.level <= LOG_LEVELS.ERROR) {
      const errorContext = {
        ...context,
        error: error
          ? {
              message: error.message,
              stack: error.stack,
              name: error.name,
            }
          : null,
      };
      console.error(this.formatMessage('ERROR', message, errorContext));
    }
  }

  /**
   * Log performance metrics
   */
  performance(label, duration, context = {}) {
    if (this.isDevelopment) {
      this.info(`Performance: ${label}`, { duration: `${duration}ms`, ...context });
    }
  }

  /**
   * Group related logs
   */
  group(label, callback) {
    if (this.isDevelopment) {
      console.group(label);
      try {
        callback();
      } finally {
        console.groupEnd();
      }
    } else {
      callback();
    }
  }

  /**
   * Log table data (development only)
   */
  table(data) {
    if (this.isDevelopment) {
      console.table(data);
    }
  }
}

// Singleton instance
const logger = new Logger();

export default logger;
