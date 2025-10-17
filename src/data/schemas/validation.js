/**
 * Validation Schemas
 * Zod schemas for data validation
 */

import { z } from 'zod';

// Common schemas
const phoneSchema = z.string().regex(/^[0-9]{10,15}$/, 'رقم الهاتف غير صحيح');
const emailSchema = z.string().email('البريد الإلكتروني غير صحيح').optional().or(z.literal(''));
const positiveNumber = z.number().positive('يجب أن يكون الرقم موجباً');
const nonNegativeNumber = z.number().nonnegative('يجب أن يكون الرقم غير سالب');

// User Schema
export const userSchema = z.object({
  username: z.string().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  email: emailSchema,
  role: z.enum(['admin', 'user'], { errorMap: () => ({ message: 'الدور غير صحيح' }) }),
});

// Customer Schema
export const customerSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  phone: phoneSchema,
  email: emailSchema,
  address: z.string().optional(),
  balance: nonNegativeNumber.optional().default(0),
  notes: z.string().optional(),
});

// Supplier Schema
export const supplierSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  phone: phoneSchema,
  email: emailSchema,
  address: z.string().optional(),
  balance: nonNegativeNumber.optional().default(0),
  notes: z.string().optional(),
});

// Batch Schema
export const batchSchema = z.object({
  metal_type_id: positiveNumber,
  grade_id: positiveNumber,
  finish_id: positiveNumber,
  supplier_id: positiveNumber,
  purchase_date: z.string().or(z.date()),
  quantity: positiveNumber,
  total_weight: positiveNumber,
  total_price: positiveNumber,
  notes: z.string().optional(),
});

// Sheet Schema
export const sheetSchema = z.object({
  batch_id: positiveNumber,
  sheet_number: positiveNumber,
  thickness: positiveNumber,
  width: positiveNumber,
  length: positiveNumber,
  weight: positiveNumber,
  price: positiveNumber,
  status: z.enum(['available', 'sold', 'reserved'], {
    errorMap: () => ({ message: 'الحالة غير صحيحة' }),
  }),
});

// Remnant Schema
export const remnantSchema = z.object({
  batch_id: positiveNumber,
  sheet_id: positiveNumber.optional(),
  thickness: positiveNumber,
  width: positiveNumber,
  length: positiveNumber,
  weight: positiveNumber,
  price: positiveNumber,
  status: z.enum(['available', 'sold'], {
    errorMap: () => ({ message: 'الحالة غير صحيحة' }),
  }),
});

// Invoice Schema
export const invoiceSchema = z.object({
  customer_id: positiveNumber,
  invoice_number: z.string().min(1, 'رقم الفاتورة مطلوب'),
  invoice_date: z.string().or(z.date()),
  total_amount: nonNegativeNumber,
  paid_amount: nonNegativeNumber.optional().default(0),
  status: z.enum(['draft', 'pending', 'paid', 'cancelled'], {
    errorMap: () => ({ message: 'الحالة غير صحيحة' }),
  }),
  notes: z.string().optional(),
});

// Invoice Item Schema
export const invoiceItemSchema = z.object({
  invoice_id: positiveNumber,
  item_type: z.enum(['sheet', 'remnant'], {
    errorMap: () => ({ message: 'نوع العنصر غير صحيح' }),
  }),
  item_id: positiveNumber,
  quantity: positiveNumber,
  weight: positiveNumber,
  unit_price: positiveNumber,
  total_price: positiveNumber,
});

// Expense Schema
export const expenseSchema = z.object({
  category: z.string().min(1, 'الفئة مطلوبة'),
  amount: positiveNumber,
  description: z.string().optional(),
  expense_date: z.string().or(z.date()),
});

// Payment Schema
export const paymentSchema = z.object({
  customer_id: positiveNumber.optional(),
  supplier_id: positiveNumber.optional(),
  payment_type: z.enum(['receive', 'pay'], {
    errorMap: () => ({ message: 'نوع الدفع غير صحيح' }),
  }),
  amount: positiveNumber,
  payment_date: z.string().or(z.date()),
  payment_method: z.string().min(1, 'طريقة الدفع مطلوبة'),
  reference: z.string().optional(),
  notes: z.string().optional(),
}).refine(
  data => data.customer_id || data.supplier_id,
  {
    message: 'يجب تحديد عميل أو مورد',
    path: ['customer_id'],
  }
);

// Metal Type Schema
export const metalTypeSchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  category: z.string().optional(),
});

// Grade Schema
export const gradeSchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  metal_type_id: positiveNumber,
});

// Finish Schema
export const finishSchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
});

// Payment Method Schema
export const paymentMethodSchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  active: z.boolean().optional().default(true),
});

// Currency Schema
export const currencySchema = z.object({
  code: z.string().length(3, 'كود العملة يجب أن يكون 3 أحرف'),
  name: z.string().min(1, 'الاسم مطلوب'),
  symbol: z.string().min(1, 'الرمز مطلوب'),
  rate: positiveNumber,
});

/**
 * Validate data against schema
 */
export const validate = (schema, data) => {
  try {
    return {
      success: true,
      data: schema.parse(data),
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.reduce((acc, err) => {
        const field = err.path.join('.');
        acc[field] = err.message;
        return acc;
      }, {});

      return {
        success: false,
        data: null,
        errors,
      };
    }

    return {
      success: false,
      data: null,
      errors: { _error: 'خطأ في التحقق من البيانات' },
    };
  }
};

/**
 * Async validation
 */
export const validateAsync = async (schema, data) => {
  try {
    const result = await schema.parseAsync(data);
    return {
      success: true,
      data: result,
      errors: null,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.reduce((acc, err) => {
        const field = err.path.join('.');
        acc[field] = err.message;
        return acc;
      }, {});

      return {
        success: false,
        data: null,
        errors,
      };
    }

    return {
      success: false,
      data: null,
      errors: { _error: 'خطأ في التحقق من البيانات' },
    };
  }
};

export default {
  userSchema,
  customerSchema,
  supplierSchema,
  batchSchema,
  sheetSchema,
  remnantSchema,
  invoiceSchema,
  invoiceItemSchema,
  expenseSchema,
  paymentSchema,
  metalTypeSchema,
  gradeSchema,
  finishSchema,
  paymentMethodSchema,
  currencySchema,
  validate,
  validateAsync,
};
