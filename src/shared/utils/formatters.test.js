import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatWeight,
  formatPercentage,
  formatPhone,
  parseNumber,
  parseDate
} from './formatters';

describe('Formatters', () => {
  describe('formatCurrency', () => {
    it('should format USD currency correctly', () => {
      expect(formatCurrency(1234.56, 'USD')).toBe('$1,234.56');
      expect(formatCurrency(0, 'USD')).toBe('$0.00');
      expect(formatCurrency(-500, 'USD')).toBe('-$500.00');
    });

    it('should format IQD currency correctly', () => {
      expect(formatCurrency(1500000, 'IQD')).toContain('1,500,000');
      expect(formatCurrency(250.5, 'IQD')).toContain('250.5');
    });

    it('should handle null and undefined', () => {
      expect(formatCurrency(null)).toBe('$0.00');
      expect(formatCurrency(undefined)).toBe('$0.00');
    });

    it('should round to specified decimal places', () => {
      expect(formatCurrency(123.456, 'USD', 2)).toBe('$123.46');
      expect(formatCurrency(123.456, 'USD', 0)).toBe('$123');
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with commas', () => {
      expect(formatNumber(1234567)).toBe('1,234,567');
      expect(formatNumber(1234.56)).toBe('1,234.56');
      expect(formatNumber(0)).toBe('0');
    });

    it('should handle decimals correctly', () => {
      expect(formatNumber(123.456, 2)).toBe('123.46');
      expect(formatNumber(123.456, 0)).toBe('123');
      expect(formatNumber(0.123456, 4)).toBe('0.1235');
    });

    it('should handle negative numbers', () => {
      expect(formatNumber(-1234)).toBe('-1,234');
      expect(formatNumber(-0.5)).toBe('-0.5');
    });

    it('should handle invalid inputs', () => {
      expect(formatNumber(null)).toBe('0');
      expect(formatNumber(undefined)).toBe('0');
      expect(formatNumber('abc')).toBe('0');
    });
  });

  describe('formatDate', () => {
    it('should format dates in default format', () => {
      const date = new Date('2025-01-15');
      expect(formatDate(date)).toMatch(/01\/15\/2025|15\/01\/2025/);
    });

    it('should format with custom format', () => {
      const date = new Date('2025-01-15T10:30:00');
      expect(formatDate(date, 'YYYY-MM-DD')).toBe('2025-01-15');
      expect(formatDate(date, 'DD/MM/YYYY')).toBe('15/01/2025');
    });

    it('should handle ISO string dates', () => {
      const isoDate = '2025-01-15T10:30:00Z';
      expect(formatDate(isoDate)).toBeDefined();
    });

    it('should handle null and invalid dates', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
      expect(formatDate('invalid')).toBe('');
    });

    it('should format relative dates', () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      expect(formatDate(today, 'relative')).toContain('Today');
      expect(formatDate(yesterday, 'relative')).toContain('Yesterday');
      expect(formatDate(tomorrow, 'relative')).toContain('Tomorrow');
    });
  });

  describe('formatWeight', () => {
    it('should format weight in kg', () => {
      expect(formatWeight(1234.56)).toBe('1,234.56 kg');
      expect(formatWeight(0)).toBe('0 kg');
      expect(formatWeight(5.5)).toBe('5.5 kg');
    });

    it('should convert to different units', () => {
      expect(formatWeight(1000, 'g')).toBe('1,000,000 g');
      expect(formatWeight(1, 'ton')).toBe('0.001 ton');
      expect(formatWeight(2.5, 'lb')).toContain('lb');
    });

    it('should handle invalid inputs', () => {
      expect(formatWeight(null)).toBe('0 kg');
      expect(formatWeight(undefined)).toBe('0 kg');
      expect(formatWeight('abc')).toBe('0 kg');
    });
  });

  describe('formatPercentage', () => {
    it('should format percentages correctly', () => {
      expect(formatPercentage(0.5)).toBe('50%');
      expect(formatPercentage(1)).toBe('100%');
      expect(formatPercentage(0.1234)).toBe('12.34%');
    });

    it('should handle decimal places', () => {
      expect(formatPercentage(0.12345, 1)).toBe('12.3%');
      expect(formatPercentage(0.12345, 0)).toBe('12%');
      expect(formatPercentage(0.12345, 3)).toBe('12.345%');
    });

    it('should handle edge cases', () => {
      expect(formatPercentage(0)).toBe('0%');
      expect(formatPercentage(-0.5)).toBe('-50%');
      expect(formatPercentage(1.5)).toBe('150%');
    });

    it('should handle invalid inputs', () => {
      expect(formatPercentage(null)).toBe('0%');
      expect(formatPercentage(undefined)).toBe('0%');
      expect(formatPercentage('abc')).toBe('0%');
    });
  });

  describe('formatPhone', () => {
    it('should format Iraqi phone numbers', () => {
      expect(formatPhone('07812345678')).toBe('0781 234 5678');
      expect(formatPhone('9647812345678')).toBe('+964 781 234 5678');
      expect(formatPhone('+9647812345678')).toBe('+964 781 234 5678');
    });

    it('should handle different formats', () => {
      expect(formatPhone('0781-234-5678')).toBe('0781 234 5678');
      expect(formatPhone('0781.234.5678')).toBe('0781 234 5678');
      expect(formatPhone('0781 234 5678')).toBe('0781 234 5678');
    });

    it('should validate phone numbers', () => {
      expect(formatPhone('123')).toBe('123'); // Invalid, return as is
      expect(formatPhone('abc')).toBe('abc'); // Invalid, return as is
    });

    it('should handle null and empty', () => {
      expect(formatPhone(null)).toBe('');
      expect(formatPhone(undefined)).toBe('');
      expect(formatPhone('')).toBe('');
    });
  });

  describe('parseNumber', () => {
    it('should parse formatted numbers', () => {
      expect(parseNumber('1,234.56')).toBe(1234.56);
      expect(parseNumber('1234')).toBe(1234);
      expect(parseNumber('-500')).toBe(-500);
    });

    it('should handle currency symbols', () => {
      expect(parseNumber('$1,234.56')).toBe(1234.56);
      expect(parseNumber('IQD 1,500,000')).toBe(1500000);
      expect(parseNumber('€ 999.99')).toBe(999.99);
    });

    it('should handle percentages', () => {
      expect(parseNumber('50%')).toBe(0.5);
      expect(parseNumber('12.5%')).toBe(0.125);
      expect(parseNumber('100%')).toBe(1);
    });

    it('should handle invalid inputs', () => {
      expect(parseNumber('abc')).toBeNaN();
      expect(parseNumber(null)).toBe(0);
      expect(parseNumber(undefined)).toBe(0);
      expect(parseNumber('')).toBe(0);
    });
  });

  describe('parseDate', () => {
    it('should parse date strings', () => {
      const date1 = parseDate('2025-01-15');
      expect(date1.getFullYear()).toBe(2025);
      expect(date1.getMonth()).toBe(0); // January is 0
      expect(date1.getDate()).toBe(15);
    });

    it('should parse different formats', () => {
      expect(parseDate('01/15/2025')).toBeInstanceOf(Date);
      expect(parseDate('15/01/2025')).toBeInstanceOf(Date);
      expect(parseDate('2025-01-15T10:30:00')).toBeInstanceOf(Date);
    });

    it('should handle Date objects', () => {
      const date = new Date();
      expect(parseDate(date)).toBe(date);
    });

    it('should handle invalid inputs', () => {
      expect(parseDate(null)).toBeNull();
      expect(parseDate(undefined)).toBeNull();
      expect(parseDate('invalid')).toBeNull();
      expect(parseDate('')).toBeNull();
    });
  });

  describe('Localization', () => {
    it('should format based on locale', () => {
      const amount = 1234.56;

      // Test Arabic locale
      const arabicFormat = formatCurrency(amount, 'IQD', 2, 'ar-IQ');
      expect(arabicFormat).toBeDefined();

      // Test English locale
      const englishFormat = formatCurrency(amount, 'USD', 2, 'en-US');
      expect(englishFormat).toBe('$1,234.56');
    });

    it('should format dates based on locale', () => {
      const date = new Date('2025-01-15');

      // Test Arabic locale
      const arabicDate = formatDate(date, 'default', 'ar-IQ');
      expect(arabicDate).toBeDefined();

      // Test English locale
      const englishDate = formatDate(date, 'default', 'en-US');
      expect(englishDate).toMatch(/1\/15\/2025/);
    });
  });

  describe('Edge Cases', () => {
    it('should handle very large numbers', () => {
      expect(formatNumber(Number.MAX_SAFE_INTEGER)).toBeDefined();
      expect(formatCurrency(999999999999)).toBeDefined();
    });

    it('should handle very small numbers', () => {
      expect(formatNumber(0.000001, 6)).toBe('0.000001');
      expect(formatPercentage(0.000001)).toBe('0.0001%');
    });

    it('should handle Infinity and NaN', () => {
      expect(formatNumber(Infinity)).toBe('∞');
      expect(formatNumber(-Infinity)).toBe('-∞');
      expect(formatNumber(NaN)).toBe('--');
    });

    it('should handle special characters in strings', () => {
      expect(parseNumber('$1,234.56 USD')).toBe(1234.56);
      expect(parseNumber('Price: 500')).toBe(500);
      expect(parseNumber('(100)')).toBe(-100); // Accounting notation
    });
  });
});