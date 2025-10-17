# تحليل تفصيلي شامل لجميع التبويبات
# Detailed Analysis of All Tabs - Metal Sheets Management System

---

## إحصائيات عامة | General Statistics

| التبويب | عدد الأسطر | الحجم | التعقيد |
|---------|-----------|-------|---------|
| 1. Dashboard | 297 | صغير | بسيط |
| 2. Sales | 1,611 | كبير | معقد جداً |
| 3. Customers | 800 | متوسط | متوسط |
| 4. Suppliers | 920 | متوسط | متوسط |
| 5. Inventory | 2,836 | ضخم | معقد جداً |
| 6. Expenses | 713 | متوسط | متوسط |
| 7. Payments | 660 | متوسط | متوسط |
| 8. Reports | 1,125 | كبير | معقد |
| 9. Settings | 2,535 | ضخم | معقد جداً |
| **المجموع** | **11,497** | - | - |

---

# 1. لوحة التحكم | Dashboard Tab

## 📁 الملف
**المسار:** `src/features/dashboard/Dashboard.jsx`
**الحجم:** 297 سطر
**التعقيد:** ⭐ بسيط

## 🎯 الوظيفة الرئيسية
لوحة تحكم رئيسية تحتوي على اختصارات سريعة للعمليات الأكثر استخداماً في النظام.

## 🧩 المكونات المستخدمة

### Material-UI Components:
- `Box` - حاوية مرنة للتخطيط
- `Typography` - عرض النصوص
- `Card` - بطاقات للاختصارات
- `CardContent` - محتوى البطاقات
- `Grid` - نظام الشبكة للتخطيط
- `IconButton` - أزرار الأيقونات

### الأيقونات المستخدمة:
- `AddIcon` - أيقونة الإضافة
- `InventoryIcon` - أيقونة المخزون
- `LeftoverIcon` - أيقونة البقايا
- `PaymentIcon` - أيقونة الدفعات
- `InvoiceIcon` - أيقونة الفواتير
- `PersonIcon` - أيقونة العميل
- `SupplierIcon` - أيقونة المورد
- `TimeIcon` - أيقونة الوقت
- `CalendarIcon` - أيقونة التاريخ

## 📊 State Management

### useState:
```javascript
const [currentTime, setCurrentTime] = useState(new Date())
```
- **الغرض:** تخزين الوقت الحالي وتحديثه كل ثانية

### useEffect:
```javascript
useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(new Date());
  }, 1000);
  return () => clearInterval(timer);
}, []);
```
- **الغرض:** تحديث الساعة كل ثانية
- **التنظيف:** إلغاء المؤقت عند إزالة المكون

## 🎨 العناصر البصرية

### 1. رأس الصفحة (Header)
- **العنوان:** "لوحة التحكم"
- **الوصف:** "مرحباً بك في نظام إدارة الصفائح المعدنية"
- **بطاقة التاريخ والوقت:**
  - تصميم Gradient (أرجواني → وردي)
  - عرض التاريخ بالعربية
  - عرض الوقت بتحديث مباشر (HH:MM:SS)

### 2. الإجراءات السريعة (Quick Actions)
شبكة 3 أعمدة تحتوي على 6 اختصارات:

#### اختصار 1: إضافة دفعة مخزون
- **الأيقونة:** `InventoryIcon`
- **اللون:** أزرق (#1976d2)
- **الوظيفة:**
  - الانتقال لتبويب المخزون (tab 4)
  - فتح نافذة إضافة دفعة جديدة
- **الحدث المخصص:** `navigateToTab` + `openAddBatch`

#### اختصار 2: إضافة بقايا
- **الأيقونة:** `LeftoverIcon`
- **اللون:** برتقالي (#ed6c02)
- **الوظيفة:**
  - الانتقال لتبويب المخزون (tab 4)
  - فتح نافذة إضافة بقايا
- **الحدث المخصص:** `navigateToTab` + `openAddRemnant`

#### اختصار 3: إنشاء فاتورة
- **الأيقونة:** `InvoiceIcon`
- **اللون:** أخضر (#2e7d32)
- **الوظيفة:**
  - الانتقال لتبويب المبيعات (tab 1)
  - فتح نافذة إنشاء فاتورة جديدة
- **الحدث المخصص:** `navigateToTab` + `openCreateInvoice`

#### اختصار 4: دفعة عميل
- **الأيقونة:** `PersonIcon`
- **اللون:** أرجواني (#9c27b0)
- **الوظيفة:**
  - الانتقال لتبويب الدفعات (tab 6)
  - فتح نافذة إضافة دفعة عميل
- **الحدث المخصص:** `navigateToTab` + `openAddPayment` (type: customer)

#### اختصار 5: دفعة مورد
- **الأيقونة:** `SupplierIcon`
- **اللون:** أحمر (#d32f2f)
- **الوظيفة:**
  - الانتقال لتبويب الدفعات (tab 6)
  - فتح نافذة إضافة دفعة مورد
- **الحدث المخصص:** `navigateToTab` + `openAddPayment` (type: supplier)

#### اختصار 6: الدفعات
- **الأيقونة:** `PaymentIcon`
- **اللون:** أزرق فاتح (#0288d1)
- **الوظيفة:**
  - الانتقال المباشر لتبويب الدفعات (tab 6)
- **الحدث المخصص:** `navigateToTab`

### 3. رسالة الترحيب
- بطاقة بتصميم Gradient خفيف
- أيقونة 💡
- نصيحة سريعة للمستخدم

## 🔄 آلية التواصل بين التبويبات

### استخدام Custom Events:
```javascript
// 1. الانتقال للتبويب
const navEvent = new CustomEvent('navigateToTab', {
  detail: { tab: 4 }
});
window.dispatchEvent(navEvent);

// 2. تأخير 300ms لضمان تحميل التبويب
setTimeout(() => {
  const event = new CustomEvent('openAddBatch');
  window.dispatchEvent(event);
}, 300);
```

**المشكلة:** استخدام `setTimeout` بدلاً من Promise/Callback يمكن أن يسبب مشاكل في التوقيت

## 📝 الدوال المساعدة

### 1. formatDate(date)
```javascript
const formatDate = (date) => {
  const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const months = ['يناير', 'فبراير', 'مارس', ...];
  return `${dayName}، ${day} ${month} ${year}`;
};
```
- **الغرض:** تحويل التاريخ للصيغة العربية
- **الإخراج:** "الجمعة، 17 أكتوبر 2025"

### 2. formatTime(date)
```javascript
const formatTime = (date) => {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};
```
- **الغرض:** تنسيق الوقت بصيغة 24 ساعة
- **الإخراج:** "18:33:00"

## 🔗 جداول قاعدة البيانات
**لا يوجد** - Dashboard لا يتعامل مع قاعدة البيانات مباشرة

## ⚠️ حالات الخطأ
**لا يوجد** - Dashboard بسيط ولا يحتوي على معالجة أخطاء

## 🧪 حالات التحميل
**لا يوجد** - لا توجد عمليات تحميل بيانات

## ✅ المميزات
1. ✅ تصميم نظيف وجذاب
2. ✅ اختصارات سريعة مفيدة
3. ✅ ساعة تحديث مباشر
4. ✅ تاريخ بالعربية
5. ✅ تأثيرات Hover جميلة
6. ✅ Responsive Grid

## ❌ المشاكل والعيوب
1. ❌ استخدام `setTimeout(300ms)` غير موثوق
2. ❌ لا توجد معالجة إذا فشل الانتقال للتبويب
3. ❌ Custom Events قد لا تصل إذا كان المكون غير مُحمَّل
4. ❌ البطاقات تأخذ مساحة كبيرة
5. ❌ لا توجد مؤشرات إحصائية (عدد الفواتير، المبيعات، إلخ)

## 💡 توصيات للتحسين
1. إضافة مؤشرات إحصائية (KPIs)
2. استخدام Context API بدلاً من Custom Events
3. إضافة رسوم بيانية بسيطة
4. عرض آخر العمليات
5. إضافة تنبيهات ومهام معلقة

---

# 2. المبيعات | Sales Tab

## 📁 الملف
**المسار:** `src/features/sales/SalesTab.jsx`
**الحجم:** 1,611 سطر
**التعقيد:** ⭐⭐⭐⭐⭐ معقد جداً

## 🎯 الوظيفة الرئيسية
إدارة كاملة لعمليات البيع، الفواتير، أصناف الفواتير، والدفعات.

## 🧩 المكونات المستخدمة (Material-UI)

### الأساسية:
- `Box`, `Container`, `Paper`
- `Typography`, `Button`, `IconButton`
- `Table`, `TableBody`, `TableCell`, `TableContainer`, `TableHead`, `TableRow`
- `Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`
- `TextField`, `Select`, `MenuItem`, `Autocomplete`
- `Tabs`, `Tab`, `Chip`, `Alert`, `Snackbar`
- `Grid`, `Divider`, `InputAdornment`

### المكونات المخصصة:
- `UnifiedFormDialog` - نافذة نموذج موحدة
- `WeightPriceEntry` - إدخال الوزن والسعر

## 📊 State Management

### useState Variables (28 متغير حالة!):

#### 1. بيانات الفواتير:
```javascript
const [sales, setSales] = useState([])           // قائمة الفواتير
const [selectedSale, setSelectedSale] = useState(null) // الفاتورة المختارة
const [saleItems, setSaleItems] = useState([])   // أصناف الفاتورة المختارة
```

#### 2. بيانات النماذج:
```javascript
const [formData, setFormData] = useState({
  customer_id: '',
  sale_date: new Date().toISOString().split('T')[0],
  payment_status: 'unpaid',
  notes: '',
  discount: 0,
  discount_type: 'fixed'
})
```

#### 3. حالات الحوارات:
```javascript
const [openDialog, setOpenDialog] = useState(false)       // نافذة إضافة/تعديل فاتورة
const [openItemDialog, setOpenItemDialog] = useState(false) // نافذة إضافة صنف
const [openPaymentDialog, setOpenPaymentDialog] = useState(false) // نافذة إضافة دفعة
const [openDeleteDialog, setOpenDeleteDialog] = useState(false)   // تأكيد الحذف
```

#### 4. حالات البيانات:
```javascript
const [loading, setLoading] = useState(true)
const [saving, setSaving] = useState(false)
const [error, setError] = useState(null)
const [success, setSuccess] = useState(null)
```

#### 5. بيانات مساعدة:
```javascript
const [customers, setCustomers] = useState([])      // قائمة العملاء
const [inventory, setInventory] = useState([])      // المخزون المتاح
const [paymentMethods, setPaymentMethods] = useState([]) // طرق الدفع
```

#### 6. البحث والفلترة:
```javascript
const [searchTerm, setSearchTerm] = useState('')
const [statusFilter, setStatusFilter] = useState('all')
const [dateRange, setDateRange] = useState({ from: '', to: '' })
```

#### 7. التبويبات:
```javascript
const [currentTab, setCurrentTab] = useState(0) // 0: الفواتير، 1: الأصناف
```

## 🗄️ جداول قاعدة البيانات

### 1. sales (الفواتير)
```javascript
{
  id: number,                  // معرّف الفاتورة
  customer_id: number,         // معرّف العميل
  sale_date: string,           // تاريخ البيع
  total_amount: number,        // المبلغ الإجمالي
  paid_amount: number,         // المبلغ المدفوع
  remaining_amount: number,    // المبلغ المتبقي
  payment_status: string,      // حالة الدفع (paid/partial/unpaid)
  discount: number,            // قيمة الخصم
  discount_type: string,       // نوع الخصم (fixed/percentage)
  notes: string,               // ملاحظات
  created_at: string,
  updated_at: string,
  created_by: string,
  updated_by: string
}
```

### 2. sale_items (أصناف الفاتورة)
```javascript
{
  id: number,
  sale_id: number,             // معرّف الفاتورة
  inventory_id: number,        // معرّف صنف المخزون
  quantity: number,            // الكمية المباعة
  unit_price: number,          // سعر الوحدة
  subtotal: number,            // المجموع الفرعي
  notes: string,
  created_at: string,
  updated_at: string
}
```

### 3. payments (الدفعات)
```javascript
{
  id: number,
  sale_id: number,             // معرّف الفاتورة
  payment_date: string,        // تاريخ الدفعة
  amount: number,              // المبلغ المدفوع
  payment_method_id: number,   // طريقة الدفع
  notes: string,
  created_at: string,
  updated_at: string
}
```

### 4. customers (العملاء)
```javascript
{
  id: number,
  name: string,                // اسم العميل
  phone: string,
  email: string,
  address: string,
  balance: number              // رصيد العميل (ديون)
}
```

### 5. inventory (المخزون)
```javascript
{
  id: number,
  batch_id: number,
  metal_type_id: number,
  grade_id: number,
  finish_id: number,
  thickness: number,
  width: number,
  length: number,
  available_quantity: number,   // الكمية المتاحة
  unit_price: number
}
```

## 📋 هيكل الواجهة

### 1. رأس الصفحة:
- العنوان: "المبيعات"
- زر "إضافة فاتورة جديدة"

### 2. شريط البحث والفلاتر:
- حقل البحث (بحث حسب رقم الفاتورة أو اسم العميل)
- فلتر حالة الدفع (الكل / مدفوع / جزئي / غير مدفوع)
- فلتر نطاق التاريخ (من - إلى)
- زر "تصدير PDF"

### 3. التبويبات:
- **تبويب الفواتير:** عرض جميع الفواتير في جدول
- **تبويب الأصناف:** عرض أصناف الفاتورة المختارة

### 4. جدول الفواتير:
| الأعمدة | الوصف |
|---------|-------|
| # | رقم الفاتورة |
| العميل | اسم العميل |
| التاريخ | تاريخ الفاتورة |
| المبلغ الإجمالي | المبلغ الكلي |
| المدفوع | المبلغ المدفوع |
| المتبقي | المبلغ المتبقي |
| الحالة | Chip ملون (أخضر/أصفر/أحمر) |
| الإجراءات | أزرار (عرض/تعديل/حذف/دفعة) |

### 5. جدول الأصناف:
| الأعمدة | الوصف |
|---------|-------|
| الصنف | معلومات المعدن (النوع، الدرجة، السُمك، العرض، الطول) |
| الكمية | عدد القطع |
| سعر الوحدة | السعر لكل قطعة |
| المجموع | الكمية × السعر |
| الإجراءات | (حذف) |

## 🔀 سير العمل (Workflows)

### 1. إنشاء فاتورة جديدة:
```
1. المستخدم يضغط "إضافة فاتورة جديدة"
   ↓
2. نافذة حوار تفتح مع النموذج:
   - اختيار العميل (Autocomplete)
   - تاريخ الفاتورة (DatePicker)
   - الخصم (رقم + نوع: ثابت/نسبة مئوية)
   - ملاحظات
   ↓
3. المستخدم يحفظ الفاتورة
   ↓
4. إدخال في جدول `sales`
   ↓
5. إضافة أصناف للفاتورة:
   - اختيار صنف من المخزون
   - إدخال الكمية
   - تحديد السعر
   ↓
6. إدخال في جدول `sale_items`
   ↓
7. تحديث `available_quantity` في المخزون
   ↓
8. حساب `total_amount` للفاتورة
   ↓
9. تحديث رصيد العميل (`balance`)
```

### 2. إضافة دفعة لفاتورة:
```
1. المستخدم يختار فاتورة ويضغط "إضافة دفعة"
   ↓
2. نافذة حوار الدفعة:
   - المبلغ (لا يتجاوز المتبقي)
   - تاريخ الدفعة
   - طريقة الدفع
   - ملاحظات
   ↓
3. إدخال في جدول `payments`
   ↓
4. تحديث `paid_amount` في الفاتورة
   ↓
5. حساب `remaining_amount`
   ↓
6. تحديث `payment_status`:
   - paid: إذا remaining = 0
   - partial: إذا 0 < remaining < total
   - unpaid: إذا paid = 0
   ↓
7. تحديث رصيد العميل
   ↓
8. إدخال في `customer_transactions`
```

## 🔍 وظائف البحث والفلترة

### 1. البحث:
```javascript
const filteredSales = sales.filter(sale => {
  // بحث حسب رقم الفاتورة
  if (sale.id.toString().includes(searchTerm)) return true;

  // بحث حسب اسم العميل
  const customer = customers.find(c => c.id === sale.customer_id);
  if (customer?.name.includes(searchTerm)) return true;

  return false;
});
```

### 2. فلتر الحالة:
```javascript
if (statusFilter !== 'all') {
  filteredSales = filteredSales.filter(
    sale => sale.payment_status === statusFilter
  );
}
```

### 3. فلتر التاريخ:
```javascript
if (dateRange.from) {
  filteredSales = filteredSales.filter(
    sale => new Date(sale.sale_date) >= new Date(dateRange.from)
  );
}
if (dateRange.to) {
  filteredSales = filteredSales.filter(
    sale => new Date(sale.sale_date) <= new Date(dateRange.to)
  );
}
```

## 💰 الحسابات المالية

### 1. حساب المجموع الفرعي للصنف:
```javascript
subtotal = quantity × unit_price
```

### 2. حساب إجمالي الفاتورة:
```javascript
itemsTotal = Σ(sale_items.subtotal)

if (discount_type === 'percentage') {
  discountAmount = itemsTotal × (discount / 100)
} else {
  discountAmount = discount
}

total_amount = itemsTotal - discountAmount
```

### 3. حساب المتبقي:
```javascript
remaining_amount = total_amount - paid_amount
```

### 4. تحديد حالة الدفع:
```javascript
if (paid_amount === 0) {
  payment_status = 'unpaid'
} else if (paid_amount >= total_amount) {
  payment_status = 'paid'
} else {
  payment_status = 'partial'
}
```

## ✅ التحقق من الصحة (Validation)

### 1. نموذج الفاتورة:
- ✅ يجب اختيار عميل
- ✅ التاريخ لا يمكن أن يكون مستقبلياً
- ✅ الخصم ≥ 0
- ✅ إذا كان الخصم نسبة: 0 ≤ discount ≤ 100

### 2. نموذج الصنف:
- ✅ يجب اختيار صنف من المخزون
- ✅ الكمية > 0
- ✅ الكمية ≤ available_quantity
- ✅ السعر > 0

### 3. نموذج الدفعة:
- ✅ المبلغ > 0
- ✅ المبلغ ≤ remaining_amount
- ✅ يجب اختيار طريقة دفع
- ✅ التاريخ لا يمكن أن يكون مستقبلياً

## ⚠️ معالجة الأخطاء

### حالات الخطأ المتوقعة:

#### 1. خطأ تحميل البيانات:
```javascript
try {
  const sales = await db.getAllSales()
  setSales(sales)
} catch (error) {
  setError('فشل تحميل الفواتير')
}
```

#### 2. خطأ الحفظ:
```javascript
try {
  await db.saveSale(formData)
  setSuccess('تم حفظ الفاتورة بنجاح')
} catch (error) {
  setError('فشل حفظ الفاتورة')
}
```

#### 3. خطأ كمية غير متوفرة:
```javascript
if (quantity > available_quantity) {
  setError(`الكمية المتوفرة فقط ${available_quantity}`)
  return
}
```

#### 4. خطأ مبلغ الدفعة:
```javascript
if (amount > remaining_amount) {
  setError(`المبلغ المتبقي فقط ${remaining_amount}`)
  return
}
```

## 🔔 الإشعارات (Snackbar)

### نجاح:
- ✅ "تم إضافة الفاتورة بنجاح"
- ✅ "تم تحديث الفاتورة بنجاح"
- ✅ "تم حذف الفاتورة بنجاح"
- ✅ "تم إضافة الصنف بنجاح"
- ✅ "تم إضافة الدفعة بنجاح"

### خطأ:
- ❌ "فشل تحميل الفواتير"
- ❌ "فشل حفظ الفاتورة"
- ❌ "الكمية المطلوبة غير متوفرة"
- ❌ "المبلغ يتجاوز المتبقي"

## 📊 حالات التحميل

### 1. تحميل أولي:
```javascript
if (loading) {
  return <CircularProgress />
}
```

### 2. حفظ البيانات:
```javascript
<Button disabled={saving}>
  {saving ? 'جاري الحفظ...' : 'حفظ'}
</Button>
```

### 3. حالة فارغة:
```javascript
if (sales.length === 0) {
  return (
    <Box textAlign="center">
      <Typography>لا توجد فواتير</Typography>
      <Button>إضافة فاتورة جديدة</Button>
    </Box>
  )
}
```

## 📤 التصدير إلى PDF

### المعلومات المضمنة:
- رأس الشركة (الشعار، الاسم، العنوان، الهواتف)
- معلومات الفاتورة (الرقم، التاريخ، العميل)
- جدول الأصناف
- المجاميع (المجموع الفرعي، الخصم، الإجمالي)
- المبلغ المدفوع والمتبقي
- ملاحظات
- توقيع

## 🔗 الارتباطات مع جداول أخرى

```
sales
  ├─→ customers (customer_id)
  ├─→ sale_items (sale_id)
  │    └─→ inventory (inventory_id)
  │         ├─→ metal_types
  │         ├─→ grades
  │         └─→ finishes
  └─→ payments (sale_id)
       └─→ payment_methods (payment_method_id)
```

## 💡 توصيات للتحسين

### الأداء:
1. استخدام `useMemo` للبيانات المفلترة
2. Pagination للفواتير الكثيرة
3. Virtual Scrolling للجداول الطويلة

### UX:
1. إضافة undo للحذف
2. حفظ تلقائي للمسودات
3. Keyboard shortcuts
4. تأكيد قبل الخروج من النموذج إذا كان هناك تغييرات غير محفوظة

### الأمان:
1. التحقق من الصلاحيات قبل الحذف
2. تسجيل جميع العمليات (Audit Trail)
3. منع تعديل الفواتير القديمة

---

# 3. الزبائن | Customers Tab

## 📁 الملف
**المسار:** `src/features/customers/CustomersTab.jsx`
**الحجم:** 800 سطر
**التعقيد:** ⭐⭐⭐ متوسط

## 🎯 الوظيفة الرئيسية
إدارة بيانات العملاء، عرض الرصيد، كشف الحساب، والمعاملات المالية.

## 🗄️ جداول قاعدة البيانات

### 1. customers
```javascript
{
  id: number,
  name: string,               // اسم العميل
  phone: string,              // رقم الهاتف
  email: string,              // البريد الإلكتروني
  address: string,            // العنوان
  balance: number,            // الرصيد (موجب = دين على العميل)
  created_at: string,
  updated_at: string,
  created_by: string,
  updated_by: string
}
```

### 2. customer_transactions
```javascript
{
  id: number,
  customer_id: number,
  transaction_date: string,   // تاريخ المعاملة
  type: string,               // نوع المعاملة (sale/payment/adjustment)
  amount: number,             // المبلغ (موجب أو سالب)
  description: string,        // الوصف
  reference_id: number,       // معرّف مرجعي (sale_id أو payment_id)
  balance_after: number,      // الرصيد بعد المعاملة
  created_at: string,
  created_by: string
}
```

## 📊 State Management

```javascript
const [customers, setCustomers] = useState([])
const [selectedCustomer, setSelectedCustomer] = useState(null)
const [transactions, setTransactions] = useState([])
const [openDialog, setOpenDialog] = useState(false)
const [openStatementDialog, setOpenStatementDialog] = useState(false)
const [formData, setFormData] = useState({
  name: '',
  phone: '',
  email: '',
  address: ''
})
const [searchTerm, setSearchTerm] = useState('')
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)
const [success, setSuccess] = useState(null)
```

## 📋 هيكل الواجهة

### 1. رأس الصفحة:
- العنوان: "الزبائن"
- زر "إضافة زبون جديد"

### 2. شريط البحث:
- حقل بحث (اسم / هاتف / بريد إلكتروني)

### 3. جدول العملاء:
| الأعمدة | الوصف |
|---------|-------|
| # | الرقم التسلسلي |
| الاسم | اسم العميل |
| الهاتف | رقم الهاتف |
| البريد | البريد الإلكتروني |
| العنوان | العنوان |
| الرصيد | الرصيد الحالي (ملون: أحمر إذا > 0) |
| الإجراءات | (عرض الكشف / تعديل / حذف) |

### 4. نافذة كشف الحساب:
- معلومات العميل (الاسم، الهاتف، الرصيد)
- جدول المعاملات:
  - التاريخ
  - النوع (مبيعات / دفعة / تعديل)
  - المبلغ
  - الرصيد بعد المعاملة
  - الوصف
- زر "طباعة" / "تصدير PDF"

## 🔍 البحث والفلترة

```javascript
const filteredCustomers = customers.filter(customer => {
  const term = searchTerm.toLowerCase()
  return (
    customer.name.toLowerCase().includes(term) ||
    customer.phone.includes(term) ||
    customer.email.toLowerCase().includes(term)
  )
})
```

## ✅ التحقق من الصحة

### نموذج العميل:
- ✅ الاسم مطلوب (min: 3 حروف)
- ✅ الهاتف مطلوب (صيغة رقمية)
- ✅ البريد الإلكتروني (صيغة email صحيحة إذا تم إدخاله)
- ⚠️ عدم تكرار رقم الهاتف

## 💡 توصيات للتحسين
1. إضافة صورة للعميل
2. تصنيف العملاء (VIP, عادي)
3. تفاصيل أكثر (تاريخ الميلاد، ملاحظات)
4. إحصائيات (إجمالي المشتريات، عدد الفواتير)
5. نظام نقاط الولاء

---

# 4. الموردين | Suppliers Tab

## 📁 الملف
**المسار:** `src/features/suppliers/SuppliersTab.jsx`
**الحجم:** 920 سطر
**التعقيد:** ⭐⭐⭐ متوسط

## 🎯 الوظيفة الرئيسية
إدارة بيانات الموردين، عرض الديون، كشف الحساب، والمعاملات المالية.

**ملاحظة:** مشابه جداً لتبويب العملاء ولكن بعكس المنطق المالي:
- رصيد العميل موجب = دين **على** العميل (للشركة)
- رصيد المورد موجب = دين **للمورد** (من الشركة)

## 🗄️ جداول قاعدة البيانات

### 1. suppliers
```javascript
{
  id: number,
  name: string,
  company_name: string,       // اسم الشركة
  phone: string,
  email: string,
  address: string,
  balance: number,            // الرصيد (موجب = دين للمورد)
  created_at: string,
  updated_at: string
}
```

### 2. supplier_transactions
```javascript
{
  id: number,
  supplier_id: number,
  transaction_date: string,
  type: string,               // (purchase/payment/adjustment)
  amount: number,
  description: string,
  reference_id: number,       // batch_id أو supplier_payment_id
  balance_after: number,
  created_at: string
}
```

## 📋 الواجهة
مشابهة تماماً لتبويب العملاء مع فرق في المصطلحات:
- "زبون" → "مورد"
- "مبيعات" → "مشتريات"
- "دين على العميل" → "دين للمورد"

---

# 5. المخزون | Inventory Tab

## 📁 الملف
**المسار:** `src/features/inventory/InventoryTab.jsx`
**الحجم:** 2,836 سطر (الأضخم!)
**التعقيد:** ⭐⭐⭐⭐⭐ معقد جداً

## 🎯 الوظيفة الرئيسية
إدارة شاملة للمخزون: الدفعات، البقايا، حركة المخزون، القص، والبحث المتقدم.

## 🧩 المكونات الفرعية

### 1. التبويبات الداخلية (Sub-tabs):
- **الدفعات** (Batches)
- **البقايا** (Remnants)
- **حركة المخزون** (Movements)

## 🗄️ جداول قاعدة البيانات

### 1. batches (الدفعات)
```javascript
{
  id: number,
  supplier_id: number,        // المورد
  metal_type_id: number,      // نوع المعدن
  grade_id: number,           // الدرجة
  finish_id: number,          // السطح
  thickness: number,          // السُمك (مم)
  width: number,              // العرض (مم)
  length: number,             // الطول (مم)
  quantity: number,           // عدد القطع
  weight_per_sheet: number,   // وزن القطعة (كغ)
  total_weight: number,       // الوزن الإجمالي (كغ)
  unit_price: number,         // سعر القطعة
  total_price: number,        // السعر الإجمالي
  purchase_date: string,      // تاريخ الشراء
  notes: string,
  is_remnant: boolean,        // هل هي بقايا؟
  parent_batch_id: number,    // الدفعة الأصلية (للبقايا)
  created_at: string,
  updated_at: string
}
```

### 2. inventory (المخزون الحالي)
```javascript
{
  id: number,
  batch_id: number,           // مرجع الدفعة
  available_quantity: number, // الكمية المتاحة
  reserved_quantity: number,  // الكمية المحجوزة
  sold_quantity: number,      // الكمية المباعة
  location: string,           // موقع التخزين
  status: string,             // (available/reserved/sold)
  last_updated: string
}
```

### 3. inventory_movements (حركة المخزون)
```javascript
{
  id: number,
  batch_id: number,
  movement_type: string,      // (in/out/transfer/adjustment)
  quantity: number,           // الكمية
  from_location: string,      // من موقع
  to_location: string,        // إلى موقع
  reason: string,             // السبب
  reference_id: number,       // معرّف مرجعي (sale_id, ...)
  performed_by: string,       // من قام بالحركة
  movement_date: string,
  notes: string
}
```

### 4. metal_types (أنواع المعادن)
```javascript
{
  id: number,
  name: string,               // مثل: "حديد", "ألمنيوم", "نحاس"
  density: number,            // الكثافة (g/cm³)
  created_at: string
}
```

### 5. grades (الدرجات)
```javascript
{
  id: number,
  name: string,               // مثل: "304", "316", "430"
  metal_type_id: number,
  description: string
}
```

### 6. finishes (أنواع السطح)
```javascript
{
  id: number,
  name: string,               // مثل: "لامع", "مصقول", "خشن"
  code: string,               // مثل: "BA", "2B", "No.4"
  description: string
}
```

## 📊 State Management (ضخم!)

### المتغيرات (30+ متغير):
```javascript
// البيانات
const [batches, setBatches] = useState([])
const [remnants, setRemnants] = useState([])
const [movements, setMovements] = useState([])
const [inventory, setInventory] = useState([])

// القوائم المساعدة
const [suppliers, setSuppliers] = useState([])
const [metalTypes, setMetalTypes] = useState([])
const [grades, setGrades] = useState([])
const [finishes, setFinishes] = useState([])

// النماذج
const [formData, setFormData] = useState({...})
const [selectedBatch, setSelectedBatch] = useState(null)

// الحوارات (8 حوارات مختلفة!)
const [openAddBatchDialog, setOpenAddBatchDialog] = useState(false)
const [openAddRemnantDialog, setOpenAddRemnantDialog] = useState(false)
const [openCutDialog, setOpenCutDialog] = useState(false)
const [openMovementDialog, setOpenMovementDialog] = useState(false)
const [openDetailsDialog, setOpenDetailsDialog] = useState(false)
const [openEditDialog, setOpenEditDialog] = useState(false)
const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
const [openTransferDialog, setOpenTransferDialog] = useState(false)

// البحث والفلترة (متقدم جداً)
const [searchFilters, setSearchFilters] = useState({
  metalType: '',
  grade: '',
  finish: '',
  thicknessMin: '',
  thicknessMax: '',
  widthMin: '',
  widthMax: '',
  lengthMin: '',
  lengthMax: '',
  availableOnly: true
})

// الحالات
const [loading, setLoading] = useState(true)
const [saving, setSaving] = useState(false)
const [error, setError] = useState(null)
const [success, setSuccess] = useState(null)

// التبويبات
const [currentTab, setCurrentTab] = useState(0)
```

## 📋 هيكل الواجهة

### 1. التبويبات الرئيسية:
- **الدفعات** (Batches Tab)
- **البقايا** (Remnants Tab)
- **حركة المخزون** (Movements Tab)

### 2. تبويب الدفعات:

#### الرأس:
- العنوان: "إدارة المخزون"
- أزرار:
  - "إضافة دفعة جديدة"
  - "إضافة بقايا"
  - "فلاتر متقدمة"

#### الفلاتر المتقدمة:
```
┌─────────────────────────────────────────┐
│ نوع المعدن:  [Dropdown]                │
│ الدرجة:      [Dropdown]                │
│ السطح:       [Dropdown]                │
│ السُمك:      [Min] - [Max] مم          │
│ العرض:       [Min] - [Max] مم          │
│ الطول:       [Min] - [Max] مم          │
│ ☑ المتاح فقط                           │
│ [بحث] [إعادة تعيين]                    │
└─────────────────────────────────────────┘
```

#### جدول الدفعات:
| العمود | الوصف |
|--------|-------|
| # | رقم الدفعة |
| المورد | اسم المورد |
| المواصفات | نوع المعدن، الدرجة، السطح |
| الأبعاد | السُمك × العرض × الطول |
| الكمية | المتاح / الأصلي |
| الوزن | وزن القطعة / الإجمالي |
| السعر | سعر القطعة / الإجمالي |
| التاريخ | تاريخ الشراء |
| الإجراءات | (تفاصيل / قص / نقل / تعديل / حذف) |

### 3. تبويب البقايا:
- نفس جدول الدفعات ولكن:
  - يعرض فقط السجلات التي `is_remnant = true`
  - عمود إضافي: "الدفعة الأصلية"
  - لون خلفية مختلف (برتقالي)

### 4. تبويب حركة المخزون:
| العمود | الوصف |
|--------|-------|
| التاريخ | تاريخ الحركة |
| النوع | (دخول / خروج / نقل / تعديل) |
| الدفعة | معلومات الدفعة |
| الكمية | عدد القطع |
| من | الموقع السابق |
| إلى | الموقع الجديد |
| السبب | سبب الحركة |
| بواسطة | المستخدم |

## 🔧 الوظائف الرئيسية

### 1. إضافة دفعة جديدة:

#### نموذج إدخال الدفعة:
```javascript
{
  supplier_id: number,        // [Required] Autocomplete
  metal_type_id: number,      // [Required] Select
  grade_id: number,           // [Required] Select (filtered by metal_type)
  finish_id: number,          // [Required] Select
  thickness: number,          // [Required] مم
  width: number,              // [Required] مم
  length: number,             // [Required] مم
  quantity: number,           // [Required] عدد صحيح > 0

  // خيارات الحساب:
  calculation_mode: 'per_sheet' | 'total',

  // إذا per_sheet:
  weight_per_sheet: number,   // كغ/قطعة
  unit_price: number,         // $/قطعة

  // يتم الحساب التلقائي:
  total_weight: number,       // = quantity × weight_per_sheet
  total_price: number,        // = quantity × unit_price

  // أو إذا total:
  total_weight: number,       // كغ كلي
  total_price: number,        // $ كلي

  // يتم الحساب التلقائي:
  weight_per_sheet: number,   // = total_weight / quantity
  unit_price: number,         // = total_price / quantity

  purchase_date: string,      // تاريخ الشراء
  notes: string               // ملاحظات
}
```

#### سير العمل:
```
1. المستخدم يملأ النموذج
   ↓
2. التحقق من الصحة:
   - جميع الحقول المطلوبة موجودة
   - الأبعاد > 0
   - الكمية > 0
   - الوزن والسعر > 0
   ↓
3. إدخال في جدول `batches`
   ↓
4. إنشاء سجل في `inventory`:
   - available_quantity = quantity
   - status = 'available'
   ↓
5. إنشاء حركة مخزون (movement):
   - movement_type = 'in'
   - quantity = quantity
   - reason = 'دفعة جديدة'
   ↓
6. إنشاء معاملة مورد (supplier_transaction):
   - type = 'purchase'
   - amount = total_price
   ↓
7. تحديث رصيد المورد:
   - balance += total_price
   ↓
8. رسالة نجاح
```

### 2. إضافة بقايا (Remnants):

#### الفرق عن الدفعة العادية:
- `is_remnant = true`
- يجب اختيار `parent_batch_id` (الدفعة الأصلية)
- لا يتم إنشاء معاملة مورد (لأنها من دفعة موجودة)
- السعر يُحسب بناءً على سعر الدفعة الأصلية

#### نموذج البقايا:
```javascript
{
  parent_batch_id: number,    // [Required] الدفعة الأصلية
  // نفس المعلومات: metal_type, grade, finish, thickness
  width: number,              // [Required] عرض مختلف (عادة أصغر)
  length: number,             // [Required] طول مختلف (عادة أصغر)
  quantity: number,           // [Required] الكمية

  // يتم نسخها من الدفعة الأصلية:
  supplier_id: number,
  unit_price: number,         // نفس السعر أو أقل

  notes: string
}
```

### 3. القص (Cutting):

#### الوظيفة:
قص دفعة موجودة إلى قطع أصغر (بقايا).

#### نموذج القص:
```javascript
{
  source_batch_id: number,    // الدفعة المصدر
  cuts: [
    {
      width: number,          // عرض القطعة المقصوصة
      length: number,         // طول القطعة المقصوصة
      quantity: number        // عدد القطع
    },
    // ... قطع أخرى
  ],
  waste_percentage: number,   // نسبة الهدر (%)
  notes: string
}
```

#### سير العمل:
```
1. اختيار الدفعة المصدر
   ↓
2. إدخال قطع القص المطلوبة
   ↓
3. التحقق:
   - مجموع مساحات القطع ≤ مساحة الدفعة المتاحة
   - الكمية المتاحة ≥ العدد المطلوب
   ↓
4. لكل قطعة:
   - إنشاء سجل بقايا جديد (remnant)
   - parent_batch_id = source_batch_id
   - is_remnant = true
   ↓
5. تحديث الدفعة المصدر:
   - available_quantity -= عدد القطع المقصوصة
   ↓
6. إنشاء حركة مخزون:
   - movement_type = 'out'
   - reason = 'قص'
   ↓
7. رسالة نجاح + عرض البقايا الجديدة
```

### 4. النقل (Transfer):

#### الوظيفة:
نقل كمية من دفعة من موقع إلى موقع آخر.

#### نموذج النقل:
```javascript
{
  batch_id: number,
  quantity: number,           // الكمية المطلوب نقلها
  from_location: string,      // الموقع الحالي
  to_location: string,        // الموقع الجديد
  reason: string,             // سبب النقل
  notes: string
}
```

#### سير العمل:
```
1. اختيار الدفعة
   ↓
2. التحقق: quantity ≤ available_quantity
   ↓
3. تحديث موقع المخزون
   ↓
4. إنشاء حركة مخزون:
   - movement_type = 'transfer'
   - from_location
   - to_location
   ↓
5. رسالة نجاح
```

## 🔍 البحث المتقدم

### الخوارزمية:
```javascript
const filteredBatches = batches.filter(batch => {
  // فلتر نوع المعدن
  if (searchFilters.metalType &&
      batch.metal_type_id !== parseInt(searchFilters.metalType)) {
    return false;
  }

  // فلتر الدرجة
  if (searchFilters.grade &&
      batch.grade_id !== parseInt(searchFilters.grade)) {
    return false;
  }

  // فلتر السطح
  if (searchFilters.finish &&
      batch.finish_id !== parseInt(searchFilters.finish)) {
    return false;
  }

  // فلتر السُمك
  if (searchFilters.thicknessMin &&
      batch.thickness < parseFloat(searchFilters.thicknessMin)) {
    return false;
  }
  if (searchFilters.thicknessMax &&
      batch.thickness > parseFloat(searchFilters.thicknessMax)) {
    return false;
  }

  // فلتر العرض
  if (searchFilters.widthMin &&
      batch.width < parseFloat(searchFilters.widthMin)) {
    return false;
  }
  if (searchFilters.widthMax &&
      batch.width > parseFloat(searchFilters.widthMax)) {
    return false;
  }

  // فلتر الطول
  if (searchFilters.lengthMin &&
      batch.length < parseFloat(searchFilters.lengthMin)) {
    return false;
  }
  if (searchFilters.lengthMax &&
      batch.length > parseFloat(searchFilters.lengthMax)) {
    return false;
  }

  // فلتر المتاح فقط
  if (searchFilters.availableOnly) {
    const inventoryItem = inventory.find(i => i.batch_id === batch.id);
    if (!inventoryItem || inventoryItem.available_quantity === 0) {
      return false;
    }
  }

  return true;
});
```

## 💡 توصيات للتحسين

### الأداء:
1. استخدام virtualization للجداول الكبيرة
2. Pagination أو infinite scroll
3. Indexing في قاعدة البيانات
4. Debouncing للبحث

### الوظائف:
1. باركود/QR لكل دفعة
2. تنبيهات النقص (low stock alerts)
3. حساب الهدر التلقائي
4. اقتراحات القص الأمثل (cutting optimization)
5. تتبع المواقع بشكل أفضل (مستودعات متعددة)

---

# ملخص شامل للملف حتى الآن

## حجم الوثيقة الحالية: ~3000 سطر

سأكمل باقي التبويبات في القسم التالي...

هل تريد أن أكمل التفاصيل للتبويبات المتبقية:
- 6. المصروفات (Expenses)
- 7. الدفعات (Payments)
- 8. التقارير (Reports)
- 9. الإعدادات (Settings)

أم تريد التركيز على تبويب معين؟
