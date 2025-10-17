/**
 * Performance Monitoring Service
 * Track and measure application performance
 */

import logger from '../logger';

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.isDevelopment = import.meta.env.DEV;
  }

  /**
   * Start timing an operation
   */
  start(label) {
    if (!this.isDevelopment) return;

    this.metrics.set(label, {
      startTime: performance.now(),
      startMark: `${label}-start`,
    });

    // Use Performance API for precise timing
    if (window.performance && window.performance.mark) {
      performance.mark(`${label}-start`);
    }
  }

  /**
   * End timing an operation
   */
  end(label, log = true) {
    if (!this.isDevelopment) return 0;

    const metric = this.metrics.get(label);
    if (!metric) {
      logger.warn(`Performance metric "${label}" was not started`);
      return 0;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    // Use Performance API
    if (window.performance && window.performance.mark && window.performance.measure) {
      performance.mark(`${label}-end`);
      try {
        performance.measure(label, `${label}-start`, `${label}-end`);
      } catch (e) {
        // Ignore errors if marks don't exist
      }
    }

    // Log if requested
    if (log) {
      logger.performance(label, duration.toFixed(2));
    }

    // Clean up
    this.metrics.delete(label);

    return duration;
  }

  /**
   * Measure async function execution time
   */
  async measure(label, fn) {
    this.start(label);
    try {
      const result = await fn();
      this.end(label);
      return result;
    } catch (error) {
      this.end(label);
      throw error;
    }
  }

  /**
   * Measure sync function execution time
   */
  measureSync(label, fn) {
    this.start(label);
    try {
      const result = fn();
      this.end(label);
      return result;
    } catch (error) {
      this.end(label);
      throw error;
    }
  }

  /**
   * Get all performance entries
   */
  getEntries(type = null) {
    if (!window.performance || !window.performance.getEntries) {
      return [];
    }

    const entries = performance.getEntries();
    return type ? entries.filter(entry => entry.entryType === type) : entries;
  }

  /**
   * Clear all marks and measures
   */
  clear() {
    this.metrics.clear();
    if (window.performance && window.performance.clearMarks) {
      performance.clearMarks();
      performance.clearMeasures();
    }
  }

  /**
   * Log memory usage (Chrome only)
   */
  logMemory() {
    if (!this.isDevelopment) return;

    if (window.performance && window.performance.memory) {
      const memory = performance.memory;
      logger.info('Memory Usage', {
        usedJSHeapSize: `${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB`,
        totalJSHeapSize: `${(memory.totalJSHeapSize / 1048576).toFixed(2)} MB`,
        jsHeapSizeLimit: `${(memory.jsHeapSizeLimit / 1048576).toFixed(2)} MB`,
      });
    }
  }

  /**
   * Monitor React component render time
   */
  onRender(id, phase, actualDuration, baseDuration, startTime, commitTime) {
    if (!this.isDevelopment) return;

    if (actualDuration > 16) {
      // Slower than 60fps
      logger.warn(`Slow component render: ${id}`, {
        phase,
        actualDuration: `${actualDuration.toFixed(2)}ms`,
        baseDuration: `${baseDuration.toFixed(2)}ms`,
      });
    }
  }

  /**
   * Get navigation timing
   */
  getNavigationTiming() {
    if (!window.performance || !window.performance.timing) {
      return null;
    }

    const timing = performance.timing;
    return {
      dns: timing.domainLookupEnd - timing.domainLookupStart,
      tcp: timing.connectEnd - timing.connectStart,
      request: timing.responseStart - timing.requestStart,
      response: timing.responseEnd - timing.responseStart,
      dom: timing.domComplete - timing.domLoading,
      load: timing.loadEventEnd - timing.loadEventStart,
      total: timing.loadEventEnd - timing.navigationStart,
    };
  }

  /**
   * Log navigation timing
   */
  logNavigationTiming() {
    if (!this.isDevelopment) return;

    const timing = this.getNavigationTiming();
    if (timing) {
      logger.info('Navigation Timing', timing);
    }
  }
}

// Singleton instance
const performanceMonitor = new PerformanceMonitor();

export default performanceMonitor;
