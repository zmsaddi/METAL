# تحليل تفصيلي للتبويبات المتبقية (6-9)
# Detailed Analysis - Remaining Tabs

---

# 6. المصروفات | Expenses Tab

## 📁 الملف
**المسار:** `src/features/expenses/ExpensesTab.jsx`
**الحجم:** 713 سطر
**التعقيد:** ⭐⭐⭐ متوسط

## 🎯 الوظيفة الرئيسية
إدارة مصروفات الشركة وتصنيفها حسب الفئات.

## 🗄️ جداول قاعدة البيانات

### 1. expenses (المصروفات)
```javascript
{
  id: number,
  category_id: number,        // معرّف الفئة
  amount: number,             // المبلغ
  description: string,        // الوصف
  expense_date: string,       // تاريخ المصروف
  notes: string,              // ملاحظات
  created_at: string,
  updated_at: string,
  created_by: string,
  updated_by: string
}
```

### 2. expense_categories (فئات المصروفات)
```javascript
{
  id: number,
  name_ar: string,            // الاسم بالعربية
  name_en: string,            // الاسم بالإنجليزية (اختياري)
  is_active: boolean,         // مفعّل أم موقوف
  created_at: string,
  updated_at: string
}
```

## 📊 State Management

### useState Variables (14 متغير):
```javascript
// التبويبات
const [currentTab, setCurrentTab] = useState(0) // 0: مصروفات، 1: فئات

// البيانات
const [expenses, setExpenses] = useState([])
const [categories, setCategories] = useState([])

// الفلترة
const [fromDate, setFromDate] = useState('')
const [toDate, setToDate] = useState('')

// الحوارات
const [openExpenseDialog, setOpenExpenseDialog] = useState(false)
const [openCategoryDialog, setOpenCategoryDialog] = useState(false)

// العناصر المختارة
const [selectedExpense, setSelectedExpense] = useState(null)
const [selectedCategory, setSelectedCategory] = useState(null)

// نماذج الإدخال
const [expenseForm, setExpenseForm] = useState({
  category_id: '',
  amount: '',
  description: '',
  expense_date: new Date().toISOString().split('T')[0],
  notes: ''
})

const [categoryForm, setCategoryForm] = useState({
  name_ar: '',
  name_en: '',
  is_active: true
})

// حالات UI
const [success, setSuccess] = useState('')
const [error, setError] = useState('')
const [errors, setErrors] = useState({})
const [categoryErrors, setCategoryErrors] = useState({})
const [loading, setLoading] = useState(false)
const [baseCurrencyInfo, setBaseCurrencyInfo] = useState({ code: 'USD', symbol: '$' })

// حوار التأكيد
const [confirmDialog, setConfirmDialog] = useState({
  open: false,
  type: 'save',
  data: null,
  action: null
})
```

## 📋 هيكل الواجهة

### 1. رأس الصفحة:
- العنوان: "إدارة المصروفات"
- الوصف: "تسجيل وإدارة مصروفات الشركة"

### 2. التبويبات الداخلية:
- **تبويب المصروفات** (Expenses)
- **تبويب الفئات** (Categories)

### 3. تبويب المصروفات:

#### أ. بطاقة الملخص:
- تصميم Gradient (بنفسجي → وردي)
- أيقونة `MoneyOffIcon`
- **إجمالي المصروفات** (مجموع كل المصروفات في الفترة)
- **الفترة الزمنية** (من - إلى)

#### ب. بطاقة الفلترة:
```
┌──────────────────────────────────────┐
│ من تاريخ     إلى تاريخ              │
│ [Date]      [Date]                  │
│                                      │
│ [تطبيق الفلتر]  [إضافة مصروف]       │
└──────────────────────────────────────┘
```

#### ج. جدول المصروفات:
| العمود | الوصف |
|--------|-------|
| التاريخ | تاريخ المصروف |
| الفئة | Chip ملون بالفئة |
| الوصف | وصف المصروف |
| المبلغ | المبلغ (بالأحمر) |
| ملاحظات | ملاحظات إضافية |
| أضيفت بواسطة | اسم المستخدم |
| إجراءات | (تعديل / حذف) |

### 4. تبويب الفئات:

#### عرض البطاقات (Grid):
- شبكة 3 أعمدة (lg)، عمودين (md)، عمود واحد (xs)
- كل بطاقة تحتوي:
  - الاسم بالعربية (عريض)
  - الاسم بالإنجليزية (إن وجد)
  - Chip الحالة (مفعّل / موقوف)
  - زر تعديل

## 🔄 سير العمل

### 1. إضافة مصروف جديد:
```
1. المستخدم يضغط "إضافة مصروف"
   ↓
2. نافذة حوار تفتح:
   - اختيار الفئة (Select)
   - إدخال المبلغ (Number)
   - إدخال الوصف (Text)
   - تاريخ المصروف (Date)
   - ملاحظات (Multiline)
   ↓
3. التحقق من الصحة:
   - الفئة مطلوبة
   - المبلغ > 0
   - الوصف مطلوب
   - التاريخ مطلوب
   ↓
4. حوار تأكيد "هل تريد الحفظ؟"
   ↓
5. إدخال في جدول `expenses`
   ↓
6. رسالة نجاح
   ↓
7. إعادة تحميل المصروفات
```

### 2. إضافة فئة جديدة:
```
1. المستخدم يضغط "إضافة فئة جديدة"
   ↓
2. نافذة حوار تفتح:
   - اسم الفئة (عربي) - مطلوب
   - اسم الفئة (إنجليزي) - اختياري
   - الحالة (Chip قابل للنقر: مفعّل/موقوف)
   ↓
3. التحقق: الاسم العربي مطلوب
   ↓
4. حوار تأكيد
   ↓
5. إدخال في جدول `expense_categories`
   ↓
6. رسالة نجاح
```

## 🔍 الفلترة

### فلتر بالتاريخ:
```javascript
// التحميل الأولي: أول يوم من الشهر الحالي → اليوم
const today = new Date().toISOString().split('T')[0];
const firstDay = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1
).toISOString().split('T')[0];

setFromDate(firstDay);
setToDate(today);

// الفلترة
const data = getAllExpenses(fromDate || null, toDate || null);
```

## 💰 الحسابات

### إجمالي المصروفات:
```javascript
const totalExpenses = expenses.reduce(
  (sum, exp) => sum + (exp.amount || 0),
  0
);
```

## ✅ التحقق من الصحة

### نموذج المصروف:
```javascript
if (!expenseForm.category_id) {
  errors.category_id = 'الفئة مطلوبة';
}

const amount = parseFloat(expenseForm.amount);
if (!expenseForm.amount || amount <= 0) {
  errors.amount = 'المبلغ يجب أن يكون أكبر من صفر';
}

if (!expenseForm.description.trim()) {
  errors.description = 'الوصف مطلوب';
}

if (!expenseForm.expense_date) {
  errors.expense_date = 'تاريخ المصروف مطلوب';
}
```

### نموذج الفئة:
```javascript
if (!categoryForm.name_ar.trim()) {
  errors.name_ar = 'اسم الفئة بالعربي مطلوب';
}
```

## 🔔 حوار التأكيد

استخدام `UnifiedConfirmDialog` لجميع العمليات:
- **save:** "هل تريد الحفظ؟"
- **update:** "هل تريد تحديث البيانات؟"
- **delete:** "هل أنت متأكد من الحذف؟"

```javascript
const openConfirm = (type, data = null, action = null) => {
  setConfirmDialog({ open: true, type, data, action });
};

// عند التأكيد:
<UnifiedConfirmDialog
  open={confirmDialog.open}
  onClose={closeConfirm}
  onConfirm={async () => {
    await confirmDialog.action();
    closeConfirm();
  }}
  {...confirmationMessages[confirmDialog.type]}
  loading={loading}
/>
```

## ⚠️ معالجة الأخطاء

### رسائل النجاح:
- ✅ "تم إضافة المصروف بنجاح"
- ✅ "تم تحديث المصروف بنجاح"
- ✅ "تم حذف المصروف بنجاح"
- ✅ "تم إضافة الفئة بنجاح"
- ✅ "تم تحديث الفئة بنجاح"

### رسائل الخطأ:
- ❌ "فشل الحفظ: [error]"
- ❌ "فشل الحذف: [error]"
- ❌ "حدث خطأ: [error.message]"

## 💡 توصيات للتحسين

### الوظائف:
1. إضافة رسم بياني للمصروفات حسب الفئة (Pie Chart)
2. مقارنة مصروفات شهر بشهر
3. تصدير تقرير المصروفات إلى Excel/PDF
4. إشعار عند تجاوز ميزانية معينة
5. ربط المصروفات بالمشاريع/الأقسام

### UX:
1. فلترة حسب الفئة بدلاً من التاريخ فقط
2. بحث في الوصف
3. Sort حسب المبلغ أو التاريخ
4. اختصارات لوحة المفاتيح

---

# 7. الدفعات | Payments Tab

## 📁 الملف
**المسار:** `src/features/payments/PaymentsTab.jsx`
**الحجم:** 660 سطر
**التعقيد:** ⭐⭐⭐ متوسط

## 🎯 الوظيفة الرئيسية
تسجيل ومتابعة دفعات الزبائن والموردين.

## 🗄️ جداول قاعدة البيانات

### 1. customer_transactions
```javascript
{
  id: number,
  customer_id: number,
  transaction_date: string,
  transaction_type: string,   // 'payment'
  amount: number,             // سالب (تخفيض للدين)
  notes: string,
  balance_after: number,      // الرصيد بعد الدفعة
  created_at: string,
  created_by: string
}
```

### 2. supplier_transactions
```javascript
{
  id: number,
  supplier_id: number,
  transaction_date: string,
  transaction_type: string,   // 'payment'
  amount: number,             // موجب (دفعة للمورد)
  notes: string,
  balance_after: number,
  created_at: string,
  created_by: string
}
```

### 3. payment_methods
```javascript
{
  id: number,
  name: string,               // "نقداً"، "شيك"، "تحويل بنكي"
  is_active: boolean
}
```

## 📊 State Management

### useState Variables (15 متغير):
```javascript
// التبويبات
const [tabValue, setTabValue] = useState(0) // 0: زبائن، 1: موردين

// معلومات العملة
const [baseCurrencyInfo, setBaseCurrencyInfo] = useState({ code: 'USD', symbol: '$' })

// البيانات
const [customers, setCustomers] = useState([])
const [suppliers, setSuppliers] = useState([])
const [paymentMethods, setPaymentMethods] = useState([])
const [customerPayments, setCustomerPayments] = useState([])
const [supplierPayments, setSupplierPayments] = useState([])

// الفلاتر
const [filterPerson, setFilterPerson] = useState('')
const [filterDateFrom, setFilterDateFrom] = useState('')
const [filterDateTo, setFilterDateTo] = useState('')

// حوار إضافة دفعة
const [openDialog, setOpenDialog] = useState(false)
const [selectedPersonId, setSelectedPersonId] = useState(null)
const [paymentAmount, setPaymentAmount] = useState('')
const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])
const [paymentMethod, setPaymentMethod] = useState('')
const [paymentCurrency, setPaymentCurrency] = useState('SYP')
const [paymentNotes, setPaymentNotes] = useState('')

// حوار التأكيد
const [confirmDialog, setConfirmDialog] = useState({
  open: false,
  type: 'save',
  data: null,
  action: null
})

// حالات UI
const [success, setSuccess] = useState('')
const [error, setError] = useState('')
const [errors, setErrors] = useState({})
const [loading, setLoading] = useState(false)
```

## 📋 هيكل الواجهة

### 1. رأس الصفحة:
- العنوان: "إدارة الدفعات"
- الوصف: "تسجيل ومتابعة دفعات الزبائن والموردين"

### 2. بطاقات الإحصائيات (Stats Cards):

شبكة 4 أعمدة:

| البطاقة | اللون | المحتوى |
|---------|-------|---------|
| إجمالي الدفعات | Gradient (بنفسجي) | المبلغ الكلي |
| عدد الدفعات | أخضر | عدد الدفعات |
| دفعات اليوم | أزرق | مبلغ دفعات اليوم |
| عدد دفعات اليوم | برتقالي | عدد دفعات اليوم |

### 3. التبويبات:
- **دفعات الزبائن** (أيقونة Person)
- **دفعات الموردين** (أيقونة Business)

### 4. بطاقة الفلاتر والإجراءات:
```
┌───────────────────────────────────────────────────┐
│ [الزبون/المورد ▼]  [من تاريخ]  [إلى تاريخ]      │
│                                                    │
│                     [🗑️] [تسجيل دفعة +]          │
└───────────────────────────────────────────────────┘
```

### 5. جدول الدفعات:
| العمود | الوصف |
|--------|-------|
| التاريخ | تاريخ الدفعة + وقت الإنشاء |
| الزبون/المورد | الاسم |
| المبلغ | Chip أخضر بالمبلغ |
| الملاحظات | ملاحظات |
| الرصيد بعد الدفعة | ملون (أحمر: دين، أخضر: لا يوجد دين) |

## 🔄 سير العمل

### تسجيل دفعة:
```
1. المستخدم يختار التبويب (زبون أو مورد)
   ↓
2. يضغط "تسجيل دفعة"
   ↓
3. نافذة حوار تفتح:
   - اختيار الزبون/المورد (Select)
   - إدخال المبلغ المدفوع (Number + Symbol)
   - اختيار العملة (SYP / USD)
   - تاريخ الدفعة (Date)
   - طريقة الدفع (Select)
   - ملاحظات (Multiline)
   ↓
4. التحقق من الصحة:
   - يجب اختيار زبون/مورد
   - المبلغ > 0
   - تاريخ مطلوب
   - طريقة دفع مطلوبة
   ↓
5. حوار تأكيد: "تسجيل دفعة بمبلغ X $؟"
   ↓
6. استدعاء:
   - settleCustomerPayment() للزبائن
   - settleSupplierPayment() للموردين
   ↓
7. إنشاء معاملة في:
   - customer_transactions أو
   - supplier_transactions
   ↓
8. تحديث رصيد الزبون/المورد
   ↓
9. رسالة نجاح: "✓ تم تسجيل الدفعة بنجاح"
```

## 📊 الحسابات والإحصائيات

### استخدام useMemo للأداء:
```javascript
// الدفعات المفلترة
const filteredPayments = useMemo(() => {
  const payments = tabValue === 0 ? customerPayments : supplierPayments;
  return payments
    .filter(p => {
      if (filterPerson && p.person_id !== parseInt(filterPerson)) return false;
      if (filterDateFrom && p.transaction_date < filterDateFrom) return false;
      if (filterDateTo && p.transaction_date > filterDateTo) return false;
      return true;
    })
    .sort((a, b) => {
      const dateCompare = b.transaction_date.localeCompare(a.transaction_date);
      if (dateCompare !== 0) return dateCompare;
      return b.id - a.id;
    });
}, [tabValue, customerPayments, supplierPayments, filterPerson, filterDateFrom, filterDateTo]);

// الإحصائيات
const stats = useMemo(() => {
  const total = filteredPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
  const count = filteredPayments.length;
  const today = new Date().toISOString().split('T')[0];
  const todayPayments = filteredPayments.filter(p => p.transaction_date === today);
  const todayTotal = todayPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
  return {
    total,
    count,
    todayTotal,
    todayCount: todayPayments.length
  };
}, [filteredPayments]);
```

## 🔗 الاستماع للأحداث من Dashboard

### Custom Event Listener:
```javascript
useEffect(() => {
  const handleOpenPayment = (event) => {
    const type = event.detail?.type; // 'customer' or 'supplier'

    // التبديل للتبويب الصحيح
    if (type === 'customer') {
      setTabValue(0);
    } else if (type === 'supplier') {
      setTabValue(1);
    }

    // فتح الحوار بعد تأخير بسيط
    setTimeout(() => {
      handleOpenDialog();
    }, 100);
  };

  window.addEventListener('openAddPayment', handleOpenPayment);

  return () => {
    window.removeEventListener('openAddPayment', handleOpenPayment);
  };
}, [paymentMethods, baseCurrencyInfo]);
```

**الهدف:** عندما يضغط المستخدم على "دفعة عميل" أو "دفعة مورد" في Dashboard، ينتقل إلى تبويب الدفعات ويفتح نافذة التسجيل تلقائياً.

## ✅ التحقق من الصحة

```javascript
if (!selectedPersonId) {
  errors.person = tabValue === 0 ? 'يجب اختيار زبون' : 'يجب اختيار مورد';
}

const amount = parseFloat(paymentAmount);
if (!amount || amount <= 0) {
  errors.amount = 'المبلغ يجب أن يكون أكبر من صفر';
}

if (!paymentDate) {
  errors.payment_date = 'تاريخ الدفع مطلوب';
}

if (!paymentMethod) {
  errors.payment_method = 'يجب اختيار طريقة الدفع';
}
```

## 💡 توصيات للتحسين

### الوظائف:
1. إضافة إمكانية حذف/تعديل الدفعة
2. طباعة إيصال للدفعة
3. تصدير سجل الدفعات إلى Excel
4. ربط الدفعة بفاتورة محددة (إذا كانت لفاتورة)
5. دعم الدفعات الجزئية المتعددة

### UX:
1. عرض الرصيد الحالي قبل إدخال الدفعة
2. اقتراح المبلغ المتبقي (Auto-fill)
3. تحذير إذا كان المبلغ أكبر من المتبقي
4. فلتر حسب طريقة الدفع
5. رسم بياني للدفعات الشهرية

---

# 8. التقارير | Reports Tab

## 📁 الملف
**المسار:** `src/features/reports/ReportsTab.jsx`
**الحجم:** 1,125 سطر
**التعقيد:** ⭐⭐⭐⭐ معقد

## 🎯 الوظيفة الرئيسية
إنشاء وعرض وطباعة تقارير مالية وإحصائية متنوعة.

## 📊 أنواع التقارير

### 1. تقرير المبيعات
- إجمالي المبيعات في فترة
- عدد الفواتير
- المبلغ المدفوع والمتبقي
- تفاصيل حسب العميل
- تفاصيل حسب نوع المعدن

### 2. تقرير المشتريات
- إجمالي المشتريات في فترة
- عدد الدفعات
- تفاصيل حسب المورد
- تفاصيل حسب نوع المعدن

### 3. تقرير المخزون
- الكميات المتاحة
- القيمة الإجمالية للمخزون
- تفاصيل حسب نوع المعدن
- البقايا والدفعات

### 4. تقرير المصروفات
- إجمالي المصروفات في فترة
- تفاصيل حسب الفئة
- مقارنة شهرية

### 5. تقرير الأرباح والخسائر
- إجمالي الإيرادات (المبيعات)
- إجمالي التكاليف (المشتريات + المصروفات)
- صافي الربح/الخسارة

### 6. تقرير حركة الزبائن
- رصيد كل زبون
- إجمالي الديون
- المعاملات

### 7. تقرير حركة الموردين
- رصيد كل مورد
- إجمالي الديون للموردين
- المعاملات

## 📋 هيكل الواجهة

### 1. رأس الصفحة:
- العنوان: "التقارير"
- الوصف: "عرض وطباعة التقارير المالية والإحصائية"

### 2. بطاقات التقارير المتاحة:
شبكة من البطاقات، كل بطاقة تحتوي:
- أيقونة التقرير
- اسم التقرير
- وصف مختصر
- زر "عرض التقرير"

### 3. حوار التقرير:
- رأس مع اسم التقرير
- فلاتر (نطاق التاريخ، إلخ)
- المحتوى (جداول، رسوم بيانية)
- أزرار (طباعة، تصدير PDF، إغلاق)

## 🔄 سير العمل

```
1. المستخدم يختار نوع التقرير
   ↓
2. نافذة حوار تفتح مع فلاتر:
   - نطاق التاريخ
   - فلاتر إضافية (حسب نوع التقرير)
   ↓
3. المستخدم يضغط "إنشاء التقرير"
   ↓
4. استعلام قاعدة البيانات
   ↓
5. معالجة البيانات وحساب الإحصائيات
   ↓
6. عرض التقرير:
   - ملخص (Summary Cards)
   - جداول تفصيلية
   - رسوم بيانية (اختياري)
   ↓
7. المستخدم يمكنه:
   - طباعة (window.print())
   - تصدير PDF
   - إغلاق
```

## 📊 استعلامات قاعدة البيانات

### مثال: تقرير المبيعات
```javascript
// الحصول على جميع المبيعات في الفترة
const sales = getAllSales(fromDate, toDate);

// حساب الإحصائيات
const totalSales = sales.reduce((sum, s) => sum + s.total_amount, 0);
const totalPaid = sales.reduce((sum, s) => sum + s.paid_amount, 0);
const totalRemaining = sales.reduce((sum, s) => sum + s.remaining_amount, 0);

// تجميع حسب العميل
const byCustomer = {};
sales.forEach(sale => {
  if (!byCustomer[sale.customer_id]) {
    byCustomer[sale.customer_id] = {
      customer_name: customers.find(c => c.id === sale.customer_id)?.name,
      count: 0,
      total: 0
    };
  }
  byCustomer[sale.customer_id].count++;
  byCustomer[sale.customer_id].total += sale.total_amount;
});
```

## 🖨️ الطباعة والتصدير

### طباعة:
```javascript
const handlePrint = () => {
  window.print();
};

// مع CSS للطباعة:
@media print {
  .no-print {
    display: none !important;
  }

  .print-break {
    page-break-after: always;
  }
}
```

### تصدير PDF:
- استخدام مكتبة `jsPDF` أو
- تحويل HTML إلى Canvas ثم PDF

## 💡 توصيات للتحسين

### الرسوم البيانية:
1. استخدام `recharts` أو `Chart.js`
2. Line Chart للمبيعات الشهرية
3. Pie Chart لتوزيع المبيعات حسب الفئة
4. Bar Chart لمقارنة الأداء

### التصدير:
1. تصدير إلى Excel (xlsx)
2. تصدير إلى CSV
3. جدولة التقارير (إرسال تلقائي)
4. حفظ التقارير المولدة

### الفلاتر:
1. مقارنة فترتين زمنيتين
2. فلتر متقدم حسب معايير متعددة
3. حفظ الفلاتر المفضلة

---

# 9. الإعدادات | Settings Tab

## 📁 الملف
**المسار:** `src/features/settings/SettingsTab.jsx`
**الحجم:** 2,535 سطر (ثاني أضخم ملف!)
**التعقيد:** ⭐⭐⭐⭐⭐ معقد جداً

## 🎯 الوظيفة الرئيسية
إدارة إعدادات النظام الكاملة: المستخدمين، العملات، طرق الدفع، الأنواع، الدرجات، أنواع السطح، وإعدادات الشركة.

## 🗄️ جداول قاعدة البيانات

### 1. users (المستخدمون)
```javascript
{
  id: number,
  username: string,           // اسم المستخدم
  password: string,           // كلمة المرور (مشفرة)
  role: string,               // 'admin' أو 'user'
  full_name: string,          // الاسم الكامل
  email: string,
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 2. currencies (العملات)
```javascript
{
  id: number,
  code: string,               // 'USD', 'SYP', 'EUR'
  name: string,               // 'دولار أمريكي'
  symbol: string,             // '$'
  exchange_rate: number,      // سعر الصرف مقابل العملة الأساسية
  is_base: boolean,           // العملة الأساسية؟
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 3. payment_methods (طرق الدفع)
```javascript
{
  id: number,
  name: string,               // 'نقداً', 'شيك', 'تحويل بنكي'
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 4. metal_types (أنواع المعادن)
```javascript
{
  id: number,
  name: string,               // 'حديد', 'ألمنيوم', 'نحاس'
  density: number,            // الكثافة g/cm³
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 5. grades (الدرجات)
```javascript
{
  id: number,
  metal_type_id: number,      // نوع المعدن
  name: string,               // '304', '316', '430'
  description: string,
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 6. finishes (أنواع السطح)
```javascript
{
  id: number,
  name: string,               // 'لامع', 'مصقول', 'خشن'
  code: string,               // 'BA', '2B', 'No.4'
  description: string,
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 7. service_types (أنواع الخدمات)
```javascript
{
  id: number,
  name: string,               // 'قص', 'ثني', 'لحام'
  base_price: number,         // السعر الأساسي
  is_active: boolean,
  created_at: string,
  updated_at: string
}
```

### 8. company_profile (معلومات الشركة)
```javascript
{
  id: number,
  company_name: string,       // اسم الشركة
  logo: string,               // شعار الشركة (Base64 أو URL)
  address: string,            // العنوان
  phone: string,              // الهاتف
  mobile: string,             // الموبايل
  email: string,              // البريد
  website: string,            // الموقع
  tax_number: string,         // الرقم الضريبي
  commercial_register: string, // السجل التجاري
  notes: string,
  created_at: string,
  updated_at: string
}
```

## 📊 State Management (ضخم!)

### useState Variables (40+ متغير!):

```javascript
// التبويبات
const [currentTab, setCurrentTab] = useState(0) // 0-7

// البيانات
const [users, setUsers] = useState([])
const [currencies, setCurrencies] = useState([])
const [paymentMethods, setPaymentMethods] = useState([])
const [metalTypes, setMetalTypes] = useState([])
const [grades, setGrades] = useState([])
const [finishes, setFinishes] = useState([])
const [serviceTypes, setServiceTypes] = useState([])
const [companyProfile, setCompanyProfile] = useState(null)

// الحوارات (8 حوارات!)
const [openUserDialog, setOpenUserDialog] = useState(false)
const [openCurrencyDialog, setOpenCurrencyDialog] = useState(false)
const [openPaymentDialog, setOpenPaymentDialog] = useState(false)
const [openMetalDialog, setOpenMetalDialog] = useState(false)
const [openGradeDialog, setOpenGradeDialog] = useState(false)
const [openFinishDialog, setOpenFinishDialog] = useState(false)
const [openServiceDialog, setOpenServiceDialog] = useState(false)
const [openCompanyDialog, setOpenCompanyDialog] = useState(false)

// العناصر المختارة
const [selectedUser, setSelectedUser] = useState(null)
const [selectedCurrency, setSelectedCurrency] = useState(null)
const [selectedPayment, setSelectedPayment] = useState(null)
const [selectedMetal, setSelectedMetal] = useState(null)
const [selectedGrade, setSelectedGrade] = useState(null)
const [selectedFinish, setSelectedFinish] = useState(null)
const [selectedService, setSelectedService] = useState(null)

// النماذج (8 نماذج!)
const [userForm, setUserForm] = useState({...})
const [currencyForm, setCurrencyForm] = useState({...})
const [paymentForm, setPaymentForm] = useState({...})
const [metalForm, setMetalForm] = useState({...})
const [gradeForm, setGradeForm] = useState({...})
const [finishForm, setFinishForm] = useState({...})
const [serviceForm, setServiceForm] = useState({...})
const [companyForm, setCompanyForm] = useState({...})

// الأخطاء (8 متغيرات أخطاء!)
const [userErrors, setUserErrors] = useState({})
const [currencyErrors, setCurrencyErrors] = useState({})
const [paymentErrors, setPaymentErrors] = useState({})
const [metalErrors, setMetalErrors] = useState({})
const [gradeErrors, setGradeErrors] = useState({})
const [finishErrors, setFinishErrors] = useState({})
const [serviceErrors, setServiceErrors] = useState({})
const [companyErrors, setCompanyErrors] = useState({})

// حالات UI
const [success, setSuccess] = useState('')
const [error, setError] = useState('')
const [loading, setLoading] = useState(false)
const [confirmDialog, setConfirmDialog] = useState({
  open: false,
  type: 'save',
  data: null,
  action: null
})
```

## 📋 هيكل الواجهة

### 1. رأس الصفحة:
- العنوان: "الإعدادات"
- الوصف: "إدارة إعدادات النظام"

### 2. التبويبات (8 تبويبات!):
1. **المستخدمون** (UsersIcon)
2. **العملات** (AttachMoneyIcon)
3. **طرق الدفع** (PaymentIcon)
4. **أنواع المعادن** (CategoryIcon)
5. **الدرجات** (GradeIcon)
6. **أنواع السطح** (StyleIcon)
7. **أنواع الخدمات** (BuildIcon)
8. **معلومات الشركة** (BusinessIcon)

### 3. لكل تبويب (1-7):

#### البنية العامة:
```
┌──────────────────────────────────────────┐
│ [إضافة جديد +]                          │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ جدول البيانات:                           │
│ ┌───────────────────────────────────┐   │
│ │ #  │ الاسم │ ... │ الحالة │ إجراءات│   │
│ ├───────────────────────────────────┤   │
│ │ 1  │ ...   │ ... │ مفعّل  │ [✏️][🗑️]│   │
│ └───────────────────────────────────┘   │
└──────────────────────────────────────────┘
```

### 4. تبويب معلومات الشركة (مختلف):

#### نموذج معلومات الشركة:
```javascript
{
  company_name: string,
  logo: string,              // تحميل صورة
  address: string,
  phone: string,
  mobile: string,
  email: string,
  website: string,
  tax_number: string,
  commercial_register: string,
  notes: string
}
```

- عرض بطاقة واحدة مع جميع المعلومات
- زر "تعديل"
- عرض الشعار (إذا موجود)
- إمكانية تحميل شعار جديد

## 🔐 إدارة المستخدمين

### نموذج المستخدم:
```javascript
{
  username: string,          // [Required] فريد
  password: string,          // [Required] عند الإنشاء
  full_name: string,         // [Required]
  email: string,             // [Optional]
  role: 'admin' | 'user',    // [Required]
  is_active: boolean         // [Required]
}
```

### التحقق:
- اسم المستخدم فريد
- كلمة المرور ≥ 6 أحرف (عند الإنشاء)
- الاسم الكامل مطلوب
- البريد بصيغة صحيحة (إذا تم إدخاله)

### الصلاحيات:
- **admin:** صلاحيات كاملة
- **user:** صلاحيات محدودة (لا يمكنه الوصول للإعدادات)

## 💱 إدارة العملات

### نموذج العملة:
```javascript
{
  code: string,              // [Required] 'USD', 'SYP'
  name: string,              // [Required] 'دولار أمريكي'
  symbol: string,            // [Required] '$'
  exchange_rate: number,     // [Required] > 0
  is_base: boolean,          // عملة أساسية؟
  is_active: boolean
}
```

### قواعد:
- **يجب وجود عملة أساسية واحدة فقط** (is_base = true)
- سعر صرف العملة الأساسية = 1
- لا يمكن حذف العملة الأساسية
- لا يمكن تعطيل العملة الأساسية

### الحسابات:
```javascript
// تحويل من عملة لأخرى
const convertCurrency = (amount, fromCurrency, toCurrency) => {
  const fromRate = fromCurrency.exchange_rate;
  const toRate = toCurrency.exchange_rate;

  // تحويل إلى العملة الأساسية أولاً
  const baseAmount = amount / fromRate;

  // ثم تحويل للعملة المطلوبة
  return baseAmount * toRate;
};
```

## 🏗️ إدارة أنواع المعادن، الدرجات، والأسطح

### العلاقة بين الجداول:
```
metal_types (1) ────→ (∞) grades
```

- كل نوع معدن له عدة درجات
- عند اختيار نوع معدن في المخزون، تُفلتر الدرجات حسب النوع

### نموذج نوع المعدن:
```javascript
{
  name: string,              // [Required] 'حديد'
  density: number,           // [Optional] g/cm³
  is_active: boolean
}
```

### نموذج الدرجة:
```javascript
{
  metal_type_id: number,     // [Required]
  name: string,              // [Required] '304'
  description: string,       // [Optional]
  is_active: boolean
}
```

### نموذج نوع السطح:
```javascript
{
  name: string,              // [Required] 'لامع'
  code: string,              // [Optional] 'BA'
  description: string,       // [Optional]
  is_active: boolean
}
```

## 🏢 معلومات الشركة

### الغرض:
- تُستخدم في:
  - رأس الفواتير
  - رأس التقارير
  - صفحة تسجيل الدخول (الشعار)
  - مستندات PDF

### تحميل الشعار:
```javascript
const handleLogoUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      setCompanyForm({ ...companyForm, logo: base64 });
    };
    reader.readAsDataURL(file);
  }
};
```

- تحويل الصورة إلى Base64
- حفظها في قاعدة البيانات
- عرضها باستخدام `<img src={logo} />`

## ✅ التحقق من الصحة

### لكل نموذج دالة تحقق منفصلة:
```javascript
const validateUserForm = () => {
  const errors = {};

  if (!userForm.username.trim()) {
    errors.username = 'اسم المستخدم مطلوب';
  }

  if (!selectedUser && !userForm.password) {
    errors.password = 'كلمة المرور مطلوبة';
  } else if (userForm.password && userForm.password.length < 6) {
    errors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
  }

  if (!userForm.full_name.trim()) {
    errors.full_name = 'الاسم الكامل مطلوب';
  }

  if (userForm.email && !isValidEmail(userForm.email)) {
    errors.email = 'البريد الإلكتروني غير صحيح';
  }

  setUserErrors(errors);
  return Object.keys(errors).length === 0;
};
```

## ⚠️ حذف البيانات

### تحذيرات خاصة:
```javascript
const handleDeleteMetal = (metalId) => {
  // التحقق من وجود دفعات مرتبطة
  const relatedBatches = getBatchesByMetalType(metalId);

  if (relatedBatches.length > 0) {
    setError(`لا يمكن حذف نوع المعدن. يوجد ${relatedBatches.length} دفعة مرتبطة به`);
    return;
  }

  // التحقق من وجود درجات مرتبطة
  const relatedGrades = getGradesByMetalType(metalId);

  if (relatedGrades.length > 0) {
    setError(`لا يمكن حذف نوع المعدن. يوجد ${relatedGrades.length} درجة مرتبطة به`);
    return;
  }

  // آمن للحذف
  openConfirm('delete', { id: metalId }, () => actualDeleteMetal(metalId));
};
```

## 💡 توصيات للتحسين

### الأمان:
1. تشفير كلمات المرور بشكل أقوى (bcrypt)
2. صلاحيات دقيقة (Granular Permissions)
3. سجل التدقيق (Audit Log) لكل التغييرات
4. مصادقة ثنائية (2FA)

### الوظائف:
1. نسخ احتياطي/استعادة للإعدادات
2. استيراد/تصدير البيانات (Excel)
3. إعدادات إضافية (المنطقة الزمنية، التنسيق)
4. إشعارات البريد الإلكتروني

### UX:
1. معالج الإعداد الأولي (Setup Wizard)
2. قوالب جاهزة للإعدادات
3. معاينة قبل الحفظ
4. تراجع عن التغييرات

---

# ملخص شامل نهائي

## إحصائيات المشروع الكاملة:

| التبويب | الأسطر | التعقيد | الحوارات | State Vars | الجداول |
|---------|--------|---------|----------|------------|---------|
| Dashboard | 297 | ⭐ | 0 | 1 | 0 |
| Sales | 1,611 | ⭐⭐⭐⭐⭐ | 4 | 28 | 5 |
| Customers | 800 | ⭐⭐⭐ | 2 | 8 | 2 |
| Suppliers | 920 | ⭐⭐⭐ | 2 | 8 | 2 |
| Inventory | 2,836 | ⭐⭐⭐⭐⭐ | 8 | 30+ | 6 |
| Expenses | 713 | ⭐⭐⭐ | 3 | 14 | 2 |
| Payments | 660 | ⭐⭐⭐ | 2 | 15 | 3 |
| Reports | 1,125 | ⭐⭐⭐⭐ | 1 | ~20 | (يقرأ من جميع الجداول) |
| Settings | 2,535 | ⭐⭐⭐⭐⭐ | 8 | 40+ | 8 |
| **المجموع** | **11,497** | - | **30** | **164+** | **28+** |

## الملفات الثلاثة الأضخم:
1. **Inventory** - 2,836 سطر
2. **Settings** - 2,535 سطر
3. **Sales** - 1,611 سطر

## المشاكل الرئيسية المشتركة:

### 1. تضخم الملفات:
- **Inventory:** يجب تقسيمه إلى 3 ملفات منفصلة (Batches, Remnants, Movements)
- **Settings:** يجب تقسيمه إلى 8 ملفات منفصلة (واحد لكل تبويب)
- **Sales:** يمكن تقسيمه (Invoices, Items, Payments)

### 2. تكرار الكود:
- Customers و Suppliers متطابقان تقريباً → دمجهما
- كل التبويبات تستخدم نفس نمط الحوارات → مكون موحد
- كل التبويبات لها نفس نمط التحقق → دالة موحدة

### 3. عدم وجود تحسين للأداء:
- لا `useMemo` في معظم التبويبات
- لا `useCallback` للدوال
- لا Pagination للجداول الكبيرة
- لا Virtual Scrolling

### 4. إدارة حالة غير منظمة:
- 164+ متغير `useState` موزعة عشوائياً
- يمكن استخدام `useReducer` للنماذج المعقدة
- يمكن استخدام Context API للبيانات المشتركة

### 5. Custom Events غير موثوقة:
- Dashboard → Inventory/Sales/Payments تستخدم Custom Events
- يجب استبدالها بـ Context API أو State Management Library

## توصيات التحسين العامة:

### الأولوية العالية:
1. ✅ تقسيم الملفات الضخمة (Inventory, Settings, Sales)
2. ✅ توحيد المكونات المتكررة (Customers/Suppliers)
3. ✅ استخدام Context API بدلاً من Custom Events
4. ✅ إضافة Pagination للجداول

### الأولوية المتوسطة:
5. ✅ استخدام `useMemo` و `useCallback`
6. ✅ إضافة Error Boundaries لكل تبويب
7. ✅ تحسين التحقق من الصحة (مكتبة موحدة)
8. ✅ إضافة Loading Skeletons بدلاً من CircularProgress

### الأولوية المنخفضة:
9. ✅ إضافة Keyboard Shortcuts
10. ✅ Dark Mode
11. ✅ Accessibility (a11y)
12. ✅ Internationalization (i18n) - تم محاولتها!

---

**تم إكمال التحليل التفصيلي لجميع التبويبات! 🎉**
