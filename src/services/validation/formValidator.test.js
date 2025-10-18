import { describe, it, expect } from 'vitest';
import { formValidator } from './formValidator';

describe('FormValidator', () => {
  describe('validateEmail', () => {
    it('should validate correct email format', () => {
      expect(formValidator.validateEmail('test@example.com')).toBe(true);
      expect(formValidator.validateEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email format', () => {
      expect(formValidator.validateEmail('invalid')).toBe(false);
      expect(formValidator.validateEmail('test@')).toBe(false);
      expect(formValidator.validateEmail('@example.com')).toBe(false);
      expect(formValidator.validateEmail('')).toBe(false);
    });
  });

  describe('validatePhone', () => {
    it('should validate correct phone numbers', () => {
      expect(formValidator.validatePhone('07812345678')).toBe(true);
      expect(formValidator.validatePhone('+9647812345678')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(formValidator.validatePhone('123')).toBe(false);
      expect(formValidator.validatePhone('abc')).toBe(false);
      expect(formValidator.validatePhone('')).toBe(false);
    });
  });

  describe('validateRequired', () => {
    it('should pass for non-empty values', () => {
      expect(formValidator.validateRequired('value')).toBe(true);
      expect(formValidator.validateRequired(123)).toBe(true);
      expect(formValidator.validateRequired(true)).toBe(true);
    });

    it('should fail for empty values', () => {
      expect(formValidator.validateRequired('')).toBe(false);
      expect(formValidator.validateRequired(null)).toBe(false);
      expect(formValidator.validateRequired(undefined)).toBe(false);
      expect(formValidator.validateRequired('   ')).toBe(false);
    });
  });

  describe('validateNumber', () => {
    it('should validate numeric values', () => {
      expect(formValidator.validateNumber(123)).toBe(true);
      expect(formValidator.validateNumber('123')).toBe(true);
      expect(formValidator.validateNumber(0)).toBe(true);
      expect(formValidator.validateNumber(-123)).toBe(true);
      expect(formValidator.validateNumber(123.45)).toBe(true);
    });

    it('should reject non-numeric values', () => {
      expect(formValidator.validateNumber('abc')).toBe(false);
      expect(formValidator.validateNumber('')).toBe(false);
      expect(formValidator.validateNumber(null)).toBe(false);
      expect(formValidator.validateNumber(undefined)).toBe(false);
      expect(formValidator.validateNumber(NaN)).toBe(false);
    });
  });

  describe('validatePositiveNumber', () => {
    it('should validate positive numbers', () => {
      expect(formValidator.validatePositiveNumber(1)).toBe(true);
      expect(formValidator.validatePositiveNumber(123.45)).toBe(true);
      expect(formValidator.validatePositiveNumber('100')).toBe(true);
    });

    it('should reject non-positive numbers', () => {
      expect(formValidator.validatePositiveNumber(0)).toBe(false);
      expect(formValidator.validatePositiveNumber(-1)).toBe(false);
      expect(formValidator.validatePositiveNumber('-123')).toBe(false);
    });
  });

  describe('validateMinLength', () => {
    it('should validate strings with minimum length', () => {
      expect(formValidator.validateMinLength('test', 3)).toBe(true);
      expect(formValidator.validateMinLength('hello', 5)).toBe(true);
      expect(formValidator.validateMinLength('abc', 1)).toBe(true);
    });

    it('should reject strings shorter than minimum', () => {
      expect(formValidator.validateMinLength('ab', 3)).toBe(false);
      expect(formValidator.validateMinLength('', 1)).toBe(false);
      expect(formValidator.validateMinLength(null, 1)).toBe(false);
    });
  });

  describe('validateMaxLength', () => {
    it('should validate strings within maximum length', () => {
      expect(formValidator.validateMaxLength('test', 10)).toBe(true);
      expect(formValidator.validateMaxLength('hello', 5)).toBe(true);
      expect(formValidator.validateMaxLength('', 5)).toBe(true);
    });

    it('should reject strings longer than maximum', () => {
      expect(formValidator.validateMaxLength('toolong', 5)).toBe(false);
      expect(formValidator.validateMaxLength('test', 3)).toBe(false);
    });
  });

  describe('validateDate', () => {
    it('should validate valid date formats', () => {
      expect(formValidator.validateDate('2025-01-01')).toBe(true);
      expect(formValidator.validateDate('2025-12-31')).toBe(true);
      expect(formValidator.validateDate(new Date())).toBe(true);
    });

    it('should reject invalid date formats', () => {
      expect(formValidator.validateDate('invalid')).toBe(false);
      expect(formValidator.validateDate('2025-13-01')).toBe(false);
      expect(formValidator.validateDate('2025-01-32')).toBe(false);
      expect(formValidator.validateDate('')).toBe(false);
    });
  });

  describe('validateRange', () => {
    it('should validate numbers within range', () => {
      expect(formValidator.validateRange(5, 1, 10)).toBe(true);
      expect(formValidator.validateRange(1, 1, 10)).toBe(true);
      expect(formValidator.validateRange(10, 1, 10)).toBe(true);
    });

    it('should reject numbers outside range', () => {
      expect(formValidator.validateRange(0, 1, 10)).toBe(false);
      expect(formValidator.validateRange(11, 1, 10)).toBe(false);
      expect(formValidator.validateRange(-5, 1, 10)).toBe(false);
    });
  });

  describe('validateForm', () => {
    it('should validate entire form with rules', () => {
      const formData = {
        email: 'test@example.com',
        phone: '07812345678',
        name: 'John Doe',
        age: 25
      };

      const rules = {
        email: { required: true, email: true },
        phone: { required: true, phone: true },
        name: { required: true, minLength: 3 },
        age: { required: true, min: 18, max: 100 }
      };

      const result = formValidator.validateForm(formData, rules);
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('should return errors for invalid form', () => {
      const formData = {
        email: 'invalid',
        phone: '123',
        name: 'Jo',
        age: 150
      };

      const rules = {
        email: { required: true, email: true },
        phone: { required: true, phone: true },
        name: { required: true, minLength: 3 },
        age: { required: true, min: 18, max: 100 }
      };

      const result = formValidator.validateForm(formData, rules);
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBeDefined();
      expect(result.errors.phone).toBeDefined();
      expect(result.errors.name).toBeDefined();
      expect(result.errors.age).toBeDefined();
    });

    it('should validate required fields', () => {
      const formData = {
        email: '',
        name: null
      };

      const rules = {
        email: { required: true },
        name: { required: true }
      };

      const result = formValidator.validateForm(formData, rules);
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toContain('required');
      expect(result.errors.name).toContain('required');
    });
  });

  describe('Custom validators', () => {
    it('should support custom validation functions', () => {
      const isEven = (value) => value % 2 === 0;

      expect(formValidator.validateCustom(4, isEven)).toBe(true);
      expect(formValidator.validateCustom(3, isEven)).toBe(false);
    });

    it('should support async validators', async () => {
      const asyncValidator = async (value) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return value === 'valid';
      };

      const result1 = await formValidator.validateAsync('valid', asyncValidator);
      expect(result1).toBe(true);

      const result2 = await formValidator.validateAsync('invalid', asyncValidator);
      expect(result2).toBe(false);
    });
  });
});