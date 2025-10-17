# 🌍 i18n Implementation - Complete TODO List
## Bilingual Support (AR/EN) with Full RTL/LTR - Quality-First Approach

**Project**: Metal Sheets Management System
**Timeline**: 6-8 weeks (with quality testing after each phase)
**Approach**: Phase → Test → Approve → Next Phase

---

## 📋 **TODO Overview**

### Phase Completion Criteria:
- ✅ All tasks completed
- ✅ All tests passed
- ✅ Code reviewed
- ✅ User acceptance testing passed
- ✅ No critical bugs
- ✅ Stakeholder approval received

---

## 🏗️ **PHASE 1: FOUNDATION SETUP** (Week 1-2)

### 📦 **1.1 Install Dependencies**
- [ ] Install i18next core packages
  ```bash
  npm install i18next react-i18next i18next-browser-languagedetector
  ```
- [ ] Install ICU message format
  ```bash
  npm install i18next-icu
  ```
- [ ] Verify all packages installed correctly
  ```bash
  npm list i18next react-i18next
  ```
- [ ] Update package.json documentation

### 📁 **1.2 Create Folder Structure**
- [ ] Create `src/i18n/` directory
- [ ] Create `src/i18n/locales/` directory
- [ ] Create `src/i18n/locales/ar/` directory (Arabic translations)
- [ ] Create `src/i18n/locales/en/` directory (English translations)
- [ ] Create subdirectories for each module:
  - [ ] `locales/ar/common.json`
  - [ ] `locales/ar/dashboard.json`
  - [ ] `locales/ar/inventory.json`
  - [ ] `locales/ar/sales.json`
  - [ ] `locales/ar/customers.json`
  - [ ] `locales/ar/suppliers.json`
  - [ ] `locales/ar/payments.json`
  - [ ] `locales/ar/expenses.json`
  - [ ] `locales/ar/reports.json`
  - [ ] `locales/ar/settings.json`
  - [ ] `locales/ar/errors.json`
  - [ ] `locales/ar/validation.json`
  - [ ] Mirror all files in `locales/en/`

### ⚙️ **1.3 Configure i18next**
- [ ] Create `src/i18n/config.js`
- [ ] Configure i18next with proper namespaces
- [ ] Setup ICU message format
- [ ] Configure language detection (localStorage + navigator)
- [ ] Set fallback language to Arabic
- [ ] Add missing key handler for development
- [ ] Configure React suspense integration
- [ ] Test configuration loads correctly

### 🔄 **1.4 Migrate Existing Translations**
- [ ] Analyze `src/shared/i18n/translations.js` (1,619 lines)
- [ ] Split translations into modules:
  - [ ] Extract common translations → `common.json`
  - [ ] Extract dashboard translations → `dashboard.json`
  - [ ] Extract inventory translations → `inventory.json`
  - [ ] Extract sales translations → `sales.json`
  - [ ] Extract customers translations → `customers.json`
  - [ ] Extract suppliers translations → `suppliers.json`
  - [ ] Extract payments translations → `payments.json`
  - [ ] Extract expenses translations → `expenses.json`
  - [ ] Extract reports translations → `reports.json`
  - [ ] Extract settings translations → `settings.json`
  - [ ] Extract errors → `errors.json`
  - [ ] Extract validation messages → `validation.json`
- [ ] Convert from object format to i18next JSON format
- [ ] Verify all keys migrated correctly
- [ ] Create English translations for all keys
- [ ] Document any missing translations

### 🎨 **1.5 Update Theme for Direction Support**
- [ ] Create `src/shared/theme/createDirectionalTheme.js`
- [ ] Add direction parameter to theme creation
- [ ] Setup dual cache (RTL and LTR)
  - [ ] `cacheRtl` for Arabic
  - [ ] `cacheLtr` for English
- [ ] Configure typography fonts for each direction
  - [ ] Arabic: Cairo/Amiri
  - [ ] English: Roboto
- [ ] Test theme switching

### 🔌 **1.6 Integrate i18n into App.jsx**
- [ ] Import i18n configuration in `main.jsx`
- [ ] Add i18n initialization before React render
- [ ] Update `App.jsx` to use `useTranslation` hook
- [ ] Implement direction detection hook
- [ ] Update CacheProvider to use correct cache based on direction
- [ ] Update ThemeProvider to use directional theme
- [ ] Add HTML `dir` and `lang` attribute management
- [ ] Test hot reload works with language switching

### 🔄 **1.7 Create Direction Management Hook**
- [ ] Create `src/shared/hooks/useDirection.js`
- [ ] Implement direction detection based on language
- [ ] Add `dir` attribute setter for `<html>`
- [ ] Add `lang` attribute setter for `<html>`
- [ ] Export `isRTL` boolean helper
- [ ] Export `dir` string value
- [ ] Test hook updates on language change

### 🌐 **1.8 Create Language Switcher Component**
- [ ] Create `src/shared/components/LanguageSwitcher.jsx`
- [ ] Implement Select dropdown with AR/EN options
- [ ] Add language change handler
- [ ] Store selection in localStorage
- [ ] Add visual indicator (flags/icons optional)
- [ ] Style to match design system
- [ ] Add to AppBar/Header
- [ ] Test persistence across page reloads

### 🧪 **1.9 PHASE 1 - QUALITY TESTING**

#### **Unit Tests**
- [ ] Test i18n configuration loads correctly
- [ ] Test language detection works
- [ ] Test fallback language (Arabic) loads when English missing
- [ ] Test namespace loading
- [ ] Test ICU message format
- [ ] Test direction hook updates correctly
- [ ] Test language switcher changes language
- [ ] Test localStorage persistence

#### **Integration Tests**
- [ ] Test theme switches from RTL to LTR
- [ ] Test cache switches between cacheRtl and cacheLtr
- [ ] Test fonts change with language
- [ ] Test HTML attributes update (dir, lang)
- [ ] Test all translation files load without errors
- [ ] Test missing key handler logs warnings

#### **Visual Tests**
- [ ] Open app in Arabic - verify RTL layout
- [ ] Open app in English - verify LTR layout
- [ ] Switch language - verify smooth transition
- [ ] Check no layout shift during switch
- [ ] Verify fonts render correctly
- [ ] Check icons flip correctly (startIcon/endIcon)

#### **Performance Tests**
- [ ] Measure language switch time (<100ms)
- [ ] Check bundle size impact (<50KB increase)
- [ ] Verify no memory leaks on language switch
- [ ] Test with React DevTools Profiler

#### **Acceptance Criteria**
- [ ] ✅ All translation files load correctly
- [ ] ✅ Language switcher works in both directions
- [ ] ✅ Direction changes instantly
- [ ] ✅ Theme updates correctly
- [ ] ✅ No console errors
- [ ] ✅ All tests passing
- [ ] ✅ Code reviewed and approved

#### **Sign-off**
- [ ] Developer sign-off
- [ ] Technical lead review
- [ ] Stakeholder approval to proceed to Phase 2

---

## 🧩 **PHASE 2: CORE COMPONENTS** (Week 3-4)

### 🔄 **2.1 Migrate App.jsx Navigation**
- [ ] Replace hardcoded menu item labels with translation keys
- [ ] Update menuItems array structure
  - [ ] Dashboard: `t('menu.dashboard')`
  - [ ] Sales: `t('menu.sales')`
  - [ ] Customers: `t('menu.customers')`
  - [ ] Suppliers: `t('menu.suppliers')`
  - [ ] Inventory: `t('menu.inventory')`
  - [ ] Expenses: `t('menu.expenses')`
  - [ ] Payments: `t('menu.payments')`
  - [ ] Reports: `t('menu.reports')`
  - [ ] Settings: `t('menu.settings')`
- [ ] Update tab labels to use translations
- [ ] Update logout button text
- [ ] Update user greeting text
- [ ] Test navigation in both languages

### 📦 **2.2 Migrate UnifiedFormDialog**
- [ ] Replace hardcoded button texts:
  - [ ] `submitText` → `t('actions.save')`
  - [ ] `cancelText` → `t('actions.cancel')`
  - [ ] Loading text → `t('common.loading')`
- [ ] Update default props to use translation keys
- [ ] Add translation support to title/subtitle
- [ ] Test dialog in both languages
- [ ] Verify button order in RTL vs LTR

### ✅ **2.3 Migrate UnifiedConfirmDialog**
- [ ] Update confirmation messages in `designSystem.js`
- [ ] Replace all hardcoded texts:
  - [ ] Save confirmation
  - [ ] Delete confirmation
  - [ ] Update confirmation
  - [ ] Payment confirmation
- [ ] Add ICU plurals for count-based messages
- [ ] Test all confirmation types
- [ ] Verify Yes/No button order

### 🚨 **2.4 Migrate Error Handling**
- [ ] Update `ErrorBoundary.jsx` error messages
- [ ] Update `ErrorNotification.jsx` messages
- [ ] Migrate all error messages to `errors.json`
- [ ] Update `useErrorHandler` hook
- [ ] Add error code → message mapping
- [ ] Test error display in both languages
- [ ] Verify error details show correctly

### ⏳ **2.5 Migrate Loading States**
- [ ] Update all "Loading..." texts
- [ ] Update "Processing..." texts
- [ ] Update "Saving..." texts
- [ ] Add skeleton loading text translations
- [ ] Test loading states in both languages

### 📊 **2.6 Migrate Dashboard Module**
- [ ] Update Dashboard page title
- [ ] Migrate all 6 shortcut cards:
  - [ ] إضافة دفعة مخزون → `t('dashboard.shortcuts.addBatch')`
  - [ ] إضافة بقايا → `t('dashboard.shortcuts.addRemnant')`
  - [ ] إنشاء فاتورة → `t('dashboard.shortcuts.createInvoice')`
  - [ ] دفعة عميل → `t('dashboard.shortcuts.customerPayment')`
  - [ ] دفعة مورد → `t('dashboard.shortcuts.supplierPayment')`
  - [ ] الدفعات → `t('dashboard.shortcuts.payments')`
- [ ] Migrate statistics cards labels
- [ ] Update quick action labels
- [ ] Test dashboard in both languages

### ⚙️ **2.7 Migrate Settings Module**
- [ ] Update all tab labels
- [ ] Migrate all setting section titles
- [ ] Update all form labels:
  - [ ] Company profile fields
  - [ ] Currency settings
  - [ ] Payment methods
  - [ ] Metal types
  - [ ] Finishes
  - [ ] Service types
  - [ ] Expense categories
- [ ] Update help text and tooltips
- [ ] Migrate validation messages
- [ ] Update success/error messages
- [ ] Test all settings forms in both languages

### 🧪 **2.8 PHASE 2 - QUALITY TESTING**

#### **Unit Tests**
- [ ] Test each migrated component renders with AR translations
- [ ] Test each migrated component renders with EN translations
- [ ] Test translation key fallbacks work
- [ ] Test ICU plurals work correctly
- [ ] Test button order in RTL vs LTR
- [ ] Test all error messages display correctly

#### **Integration Tests**
- [ ] Test navigation menu in both languages
- [ ] Test all dialogs open/close correctly
- [ ] Test form validation messages in both languages
- [ ] Test error boundaries catch and display errors
- [ ] Test dashboard shortcuts work in both languages
- [ ] Test settings save correctly regardless of language

#### **Visual Tests**
- [ ] Screenshot menu in AR - verify RTL alignment
- [ ] Screenshot menu in EN - verify LTR alignment
- [ ] Screenshot dialogs in both languages - verify layout
- [ ] Screenshot dashboard in both languages
- [ ] Screenshot settings in both languages
- [ ] Verify no text overflow in any language
- [ ] Verify icon positions correct in both directions

#### **Functional Tests**
- [ ] Click each menu item in AR - verify navigation
- [ ] Click each menu item in EN - verify navigation
- [ ] Open all dialogs in AR - verify content
- [ ] Open all dialogs in EN - verify content
- [ ] Submit forms in AR - verify validation
- [ ] Submit forms in EN - verify validation
- [ ] Trigger errors in both languages
- [ ] Test dashboard shortcuts in both languages

#### **Accessibility Tests**
- [ ] Test screen reader support (AR voice)
- [ ] Test screen reader support (EN voice)
- [ ] Test keyboard navigation in both directions
- [ ] Test focus order in RTL vs LTR
- [ ] Verify ARIA labels translated

#### **Translation Quality**
- [ ] Native Arabic speaker reviews AR translations
- [ ] Native English speaker reviews EN translations
- [ ] Verify terminology consistency
- [ ] Check for cultural appropriateness
- [ ] Verify professional tone maintained

#### **Acceptance Criteria**
- [ ] ✅ All core components use i18n
- [ ] ✅ No hardcoded strings in core components
- [ ] ✅ Navigation works flawlessly in both languages
- [ ] ✅ Dialogs display correctly in both languages
- [ ] ✅ Settings module 100% translated
- [ ] ✅ All tests passing
- [ ] ✅ User testing completed

#### **Sign-off**
- [ ] Developer sign-off
- [ ] QA team approval
- [ ] Native speaker approval (AR + EN)
- [ ] Stakeholder approval to proceed to Phase 3

---

## 📦 **PHASE 3: FEATURE MODULES** (Week 5-6)

### 📦 **3.1 Migrate Inventory Module**
- [ ] Update InventoryTab.jsx page title
- [ ] Migrate tab labels (Full Sheets / Remnants)
- [ ] Update Add Batch dialog:
  - [ ] All form labels
  - [ ] Section titles (Batch Details, Pricing, Payment)
  - [ ] Radio button labels (weight/pricing modes)
  - [ ] Help text
  - [ ] Validation messages
- [ ] Update Add Remnant dialog (same as batch)
- [ ] Migrate table headers:
  - [ ] Code
  - [ ] Metal Type
  - [ ] Dimensions
  - [ ] Quantity
  - [ ] Actions
- [ ] Update filter labels
- [ ] Migrate button texts
- [ ] Update WeightPriceEntry component labels
- [ ] Test inventory in both languages

### 💰 **3.2 Migrate Sales Module**
- [ ] Update SalesTab.jsx page title
- [ ] Migrate Create Invoice dialog:
  - [ ] All form labels
  - [ ] Customer selection
  - [ ] Payment method
  - [ ] Currency
  - [ ] Date fields
- [ ] Update SaleItemsForm component:
  - [ ] Add item button
  - [ ] Table headers
  - [ ] Remove item tooltip
  - [ ] Total calculation labels
- [ ] Migrate sales table columns
- [ ] Update status chips (Paid/Unpaid/Partial)
- [ ] Update invoice number format
- [ ] Migrate validation messages
- [ ] Test sales flow in both languages

### 👥 **3.3 Migrate Customers Module**
- [ ] Update CustomersTab.jsx page title
- [ ] Migrate tab labels (List / Summary)
- [ ] Update Add/Edit Customer dialog:
  - [ ] Name
  - [ ] Company name
  - [ ] Phone 1/2
  - [ ] Address
  - [ ] Email
  - [ ] Tax number
  - [ ] Notes
- [ ] Update Payment dialog:
  - [ ] Amount
  - [ ] Date
  - [ ] Payment method
  - [ ] Notes
- [ ] Update Statement dialog:
  - [ ] Title
  - [ ] Date filters
  - [ ] Table headers (Date, Type, Notes, Amount, Balance)
- [ ] Migrate table headers
- [ ] Update balance chip labels
- [ ] Update button texts
- [ ] Test customers in both languages

### 🚚 **3.4 Migrate Suppliers Module**
- [ ] Update SuppliersTab.jsx page title
- [ ] Migrate all forms (same structure as Customers)
- [ ] Update Purchase Batches tab
- [ ] Update Batch Details dialog
- [ ] Migrate statement dialog
- [ ] Update all table headers
- [ ] Test suppliers in both languages

### 💳 **3.5 Migrate Payments Module**
- [ ] Update PaymentsTab.jsx page title
- [ ] Migrate tab labels (Customer Payments / Supplier Payments)
- [ ] Update Add Payment dialog
- [ ] Migrate table headers
- [ ] Update payment type labels
- [ ] Update status indicators
- [ ] Test payments in both languages

### 💸 **3.6 Migrate Expenses Module**
- [ ] Update ExpensesTab.jsx page title
- [ ] Update Add Expense dialog:
  - [ ] Description
  - [ ] Amount
  - [ ] Category
  - [ ] Date
  - [ ] Payment method
  - [ ] Notes
- [ ] Migrate table headers
- [ ] Update category labels
- [ ] Test expenses in both languages

### 🧪 **3.7 PHASE 3 - QUALITY TESTING**

#### **Unit Tests**
- [ ] Test each module renders in AR
- [ ] Test each module renders in EN
- [ ] Test all forms validate correctly in both languages
- [ ] Test all CRUD operations work
- [ ] Test search/filter in both languages
- [ ] Test table sorting in both languages

#### **Integration Tests**
- [ ] Test Inventory → Sales flow
- [ ] Test Customers → Payments flow
- [ ] Test Suppliers → Expenses flow
- [ ] Test cross-module navigation
- [ ] Test data persistence in both languages
- [ ] Test database queries with language parameter

#### **Visual Tests**
- [ ] Screenshot all modules in AR
- [ ] Screenshot all modules in EN
- [ ] Verify table alignment (numbers right, text follows dir)
- [ ] Verify form layout in both directions
- [ ] Check date/number formatting
- [ ] Verify currency symbols display correctly

#### **Functional Tests - Inventory**
- [ ] Add batch in AR - verify saved correctly
- [ ] Add batch in EN - verify saved correctly
- [ ] Add remnant in both languages
- [ ] Search/filter in both languages
- [ ] View batch details in both languages

#### **Functional Tests - Sales**
- [ ] Create invoice in AR
- [ ] Create invoice in EN
- [ ] Add items in both languages
- [ ] Calculate totals correctly
- [ ] Print invoice (test in Phase 4)

#### **Functional Tests - Customers/Suppliers**
- [ ] Add customer in AR
- [ ] Add customer in EN
- [ ] Record payment in both languages
- [ ] View statement in both languages
- [ ] Search by name in both languages

#### **Functional Tests - Payments/Expenses**
- [ ] Add payment in both languages
- [ ] Add expense in both languages
- [ ] Filter by date in both languages
- [ ] View details in both languages

#### **Data Integrity Tests**
- [ ] Verify data saved in correct language
- [ ] Verify bilingual data displays correctly
- [ ] Test switching language mid-form
- [ ] Verify no data loss on language switch
- [ ] Test database queries return correct language

#### **Performance Tests**
- [ ] Measure table rendering time with 1000+ rows
- [ ] Test search performance in both languages
- [ ] Verify no lag when switching language
- [ ] Check memory usage

#### **Translation Quality**
- [ ] Review all module translations (AR)
- [ ] Review all module translations (EN)
- [ ] Verify business terminology correct
- [ ] Check for consistency across modules
- [ ] Verify validation messages clear

#### **Acceptance Criteria**
- [ ] ✅ All feature modules 100% translated
- [ ] ✅ All forms work in both languages
- [ ] ✅ All tables display correctly
- [ ] ✅ Search/filter work in both languages
- [ ] ✅ Data integrity maintained
- [ ] ✅ No performance degradation
- [ ] ✅ All tests passing
- [ ] ✅ User acceptance testing passed

#### **Sign-off**
- [ ] Developer sign-off
- [ ] QA team approval
- [ ] Business users testing approval
- [ ] Translation quality approval
- [ ] Stakeholder approval to proceed to Phase 4

---

## 📊 **PHASE 4: REPORTS & PDFs** (Week 7)

### 📈 **4.1 Migrate Reports Module**
- [ ] Update ReportsTab.jsx page title
- [ ] Migrate all report type labels:
  - [ ] Sales reports
  - [ ] Purchase reports
  - [ ] Customer statements
  - [ ] Supplier statements
  - [ ] Inventory reports
  - [ ] Expense reports
- [ ] Update date range picker labels
- [ ] Migrate chart labels and legends
- [ ] Update export button texts
- [ ] Migrate filter labels
- [ ] Test reports in both languages

### 📄 **4.2 Update Invoice PDF Template**
- [ ] Create bilingual invoice template function
- [ ] Add language parameter to `generateInvoicePDF(sale, lang)`
- [ ] Load English font (Roboto) for PDF
- [ ] Update document structure:
  - [ ] Header (Company name, logo)
  - [ ] Invoice title
  - [ ] Invoice number/date
  - [ ] Customer details
  - [ ] Items table (headers, data)
  - [ ] Totals section
  - [ ] Footer (notes, signatures)
- [ ] Set alignment based on language (right for AR, left for EN)
- [ ] Test PDF generation in AR
- [ ] Test PDF generation in EN
- [ ] Verify fonts render correctly
- [ ] Verify alignment correct

### 📄 **4.3 Update Statement PDF Template**
- [ ] Create bilingual statement template
- [ ] Add language parameter to `generateStatementPDF()`
- [ ] Update customer/supplier name display
- [ ] Migrate all text in template:
  - [ ] Title
  - [ ] Date range
  - [ ] Transaction table headers
  - [ ] Opening/closing balance labels
  - [ ] Total labels
- [ ] Test statement PDF in both languages
- [ ] Verify table alignment

### 📄 **4.4 Update Batch PDF Template**
- [ ] Create bilingual batch template
- [ ] Add language parameter
- [ ] Migrate all labels:
  - [ ] Sheet code
  - [ ] Metal type
  - [ ] Dimensions
  - [ ] Quantity
  - [ ] Supplier
  - [ ] Received date
  - [ ] Storage location
- [ ] Test batch PDF in both languages

### 📄 **4.5 Update Report PDF Templates**
- [ ] Migrate sales report PDF
- [ ] Migrate purchase report PDF
- [ ] Migrate inventory report PDF
- [ ] Migrate expense report PDF
- [ ] Add language selection before PDF generation
- [ ] Test all report PDFs in both languages

### 🔢 **4.6 Implement Number Formatting**
- [ ] Create `useFormatNumber` hook
- [ ] Use `Intl.NumberFormat` with current language
- [ ] Update all number displays to use hook:
  - [ ] Prices/amounts
  - [ ] Quantities
  - [ ] Percentages
  - [ ] Weights
- [ ] Test Arabic-Indic numerals (١٢٣٤٥٦٧٨٩٠)
- [ ] Test Western numerals (0123456789)
- [ ] Verify decimal separators
- [ ] Verify thousand separators

### 📅 **4.7 Implement Date Formatting**
- [ ] Create `useFormatDate` hook
- [ ] Use `Intl.DateTimeFormat` with current language
- [ ] Update all date displays to use hook:
  - [ ] Short dates (DD/MM/YYYY)
  - [ ] Long dates (17 October 2025)
  - [ ] Date + Time
  - [ ] Relative dates (Today, Yesterday)
- [ ] Test Arabic date formatting
- [ ] Test English date formatting
- [ ] Verify month names translated

### 💱 **4.8 Implement Currency Formatting**
- [ ] Create `useFormatCurrency` hook
- [ ] Support multiple currencies (USD, SYP, EUR, etc.)
- [ ] Format with proper symbol placement
- [ ] Test currency display in both languages
- [ ] Verify symbol position (before/after amount)

### 🧪 **4.9 PHASE 4 - QUALITY TESTING**

#### **Unit Tests**
- [ ] Test each PDF template generates in AR
- [ ] Test each PDF template generates in EN
- [ ] Test number formatting hook outputs correctly
- [ ] Test date formatting hook outputs correctly
- [ ] Test currency formatting hook outputs correctly
- [ ] Test chart labels translate correctly

#### **Integration Tests**
- [ ] Test report generation end-to-end in AR
- [ ] Test report generation end-to-end in EN
- [ ] Test PDF download in both languages
- [ ] Test PDF print in both languages
- [ ] Test export to Excel with correct formatting

#### **Visual Tests - PDFs**
- [ ] Generate invoice PDF in AR - verify layout
- [ ] Generate invoice PDF in EN - verify layout
- [ ] Generate statement PDF in AR
- [ ] Generate statement PDF in EN
- [ ] Generate batch PDF in both languages
- [ ] Generate all report PDFs in both languages
- [ ] Verify fonts load correctly
- [ ] Verify alignment (RTL vs LTR)
- [ ] Verify no text overflow
- [ ] Verify tables formatted correctly
- [ ] Verify page breaks work
- [ ] Verify headers/footers show

#### **Visual Tests - Reports**
- [ ] Screenshot sales report in AR
- [ ] Screenshot sales report in EN
- [ ] Verify chart labels in both languages
- [ ] Verify legend translations
- [ ] Verify axis labels
- [ ] Check date formatting on charts
- [ ] Check number formatting on charts

#### **Functional Tests - PDFs**
- [ ] Generate and download invoice in AR - open and review
- [ ] Generate and download invoice in EN - open and review
- [ ] Generate statement for customer in AR
- [ ] Generate statement for supplier in EN
- [ ] Generate batch details PDF in both languages
- [ ] Print PDF directly from browser (both languages)
- [ ] Email PDF (verify attachment opens correctly)

#### **Functional Tests - Reports**
- [ ] Generate sales report for date range in AR
- [ ] Generate sales report for date range in EN
- [ ] Filter report data in both languages
- [ ] Export report to Excel in AR
- [ ] Export report to Excel in EN
- [ ] Verify exported data readable

#### **Formatting Tests**
- [ ] Test number formatting with decimals
  - [ ] AR: ١٬٢٣٤٫٥٦
  - [ ] EN: 1,234.56
- [ ] Test date formatting:
  - [ ] AR: ١٧ أكتوبر ٢٠٢٥
  - [ ] EN: October 17, 2025
- [ ] Test currency formatting:
  - [ ] AR: ١٬٢٣٤٫٥٦ US$
  - [ ] EN: $1,234.56
- [ ] Test large numbers (millions)
- [ ] Test negative numbers
- [ ] Test zero values

#### **Cross-browser Tests**
- [ ] Test PDFs in Chrome (AR + EN)
- [ ] Test PDFs in Firefox (AR + EN)
- [ ] Test PDFs in Edge (AR + EN)
- [ ] Test PDF viewer compatibility
- [ ] Test print preview in all browsers

#### **Translation Quality**
- [ ] Review all PDF templates (AR)
- [ ] Review all PDF templates (EN)
- [ ] Verify report terminology
- [ ] Check chart/graph labels
- [ ] Verify professional appearance

#### **Acceptance Criteria**
- [ ] ✅ All PDFs generate correctly in both languages
- [ ] ✅ All reports display correctly in both languages
- [ ] ✅ Number/date/currency formatting works
- [ ] ✅ Charts and graphs translated
- [ ] ✅ No layout issues in PDFs
- [ ] ✅ All fonts render correctly
- [ ] ✅ All tests passing
- [ ] ✅ User acceptance testing passed

#### **Sign-off**
- [ ] Developer sign-off
- [ ] QA team approval
- [ ] Business users approve PDF layouts
- [ ] Print samples reviewed and approved
- [ ] Stakeholder approval to proceed to Phase 5

---

## 🗄️ **PHASE 5: DATABASE & REFINEMENT** (Week 8)

### 📊 **5.1 Database Schema Migration**
- [ ] Backup production database
- [ ] Create migration script `add_english_columns.sql`:
  ```sql
  ALTER TABLE customers ADD COLUMN name_en TEXT;
  ALTER TABLE customers ADD COLUMN company_name_en TEXT;
  ALTER TABLE customers ADD COLUMN address_en TEXT;

  ALTER TABLE suppliers ADD COLUMN name_en TEXT;
  ALTER TABLE suppliers ADD COLUMN company_name_en TEXT;
  ALTER TABLE suppliers ADD COLUMN address_en TEXT;

  ALTER TABLE expenses ADD COLUMN description_en TEXT;

  ALTER TABLE batches ADD COLUMN storage_location_en TEXT;
  ```
- [ ] Test migration on development database
- [ ] Verify no data loss
- [ ] Run migration on production database
- [ ] Create rollback script (just in case)
- [ ] Document schema changes

### 🔄 **5.2 Update Database Query Functions**
- [ ] Update `getCustomers()` to accept language parameter
- [ ] Update `getSuppliers()` to accept language parameter
- [ ] Update `getExpenses()` to accept language parameter
- [ ] Update `getBatches()` to accept language parameter
- [ ] Use COALESCE for fallback (EN → AR if EN missing)
- [ ] Test queries return correct language data
- [ ] Verify fallback works when translation missing

### 📝 **5.3 Add Bilingual Input to Forms**
- [ ] Add "Name (English)" field to Customer form
- [ ] Add "Company Name (English)" field to Customer form
- [ ] Add "Address (English)" field to Customer form
- [ ] Add same fields to Supplier form
- [ ] Add "Description (English)" to Expense form
- [ ] Add "Storage Location (English)" to Batch form
- [ ] Make English fields optional (not required)
- [ ] Add helper text explaining bilingual support
- [ ] Test forms save both languages

### 🔍 **5.4 Update Search/Filter Logic**
- [ ] Update customer search to search both name and name_en
- [ ] Update supplier search to search both languages
- [ ] Update expense filter to search both languages
- [ ] Update inventory search to handle both languages
- [ ] Test search works regardless of current language
- [ ] Verify results displayed in current language

### 🎨 **5.5 UI Polish**
- [ ] Review all pages for text overflow
- [ ] Fix any layout issues in EN
- [ ] Fix any layout issues in AR
- [ ] Adjust button widths if needed
- [ ] Fix table column widths
- [ ] Check responsive design in both languages
- [ ] Test on mobile/tablet (RTL + LTR)
- [ ] Verify all tooltips translated
- [ ] Check all icons positioned correctly

### 🔧 **5.6 Translation Improvements**
- [ ] Review all translations for consistency
- [ ] Fix any typos or grammatical errors
- [ ] Improve unclear translations
- [ ] Add missing translations (if any)
- [ ] Verify terminology used consistently
- [ ] Get native speaker final review
- [ ] Update translation files with corrections

### 🐛 **5.7 Bug Fixes**
- [ ] Fix any issues found during testing
- [ ] Address edge cases
- [ ] Fix layout quirks
- [ ] Resolve performance issues
- [ ] Fix any accessibility issues
- [ ] Update error handling if needed

### 📚 **5.8 Create Translation Documentation**
- [ ] Document translation key naming convention
- [ ] Create guide for adding new translations
- [ ] Document ICU message format usage
- [ ] Create examples for common patterns
- [ ] Document how to handle plurals
- [ ] Document how to handle gender (if applicable)
- [ ] Create FAQ for developers

### 🧪 **5.9 PHASE 5 - QUALITY TESTING**

#### **Database Tests**
- [ ] Verify schema migration successful
- [ ] Test all queries with language='ar'
- [ ] Test all queries with language='en'
- [ ] Test fallback when English missing
- [ ] Verify data integrity maintained
- [ ] Test data saved in both languages
- [ ] Test search across both languages
- [ ] Verify no performance degradation

#### **Form Tests**
- [ ] Test customer form with AR+EN data
- [ ] Test supplier form with AR+EN data
- [ ] Test expense form with AR+EN data
- [ ] Test batch form with AR+EN data
- [ ] Verify validation works on both fields
- [ ] Test saving with only AR filled
- [ ] Test saving with both AR+EN filled
- [ ] Verify data displayed correctly

#### **Search/Filter Tests**
- [ ] Search customers by Arabic name
- [ ] Search customers by English name
- [ ] Search in AR interface - find EN data
- [ ] Search in EN interface - find AR data
- [ ] Test complex filters in both languages
- [ ] Verify search performance

#### **Full Regression Testing**
- [ ] Test all features in Arabic
- [ ] Test all features in English
- [ ] Test switching language mid-workflow
- [ ] Test all CRUD operations
- [ ] Test all reports and PDFs
- [ ] Test data export/import
- [ ] Test printing
- [ ] Test all error scenarios

#### **Performance Testing**
- [ ] Measure app load time (AR vs EN)
- [ ] Measure language switch time
- [ ] Measure database query time (with language)
- [ ] Measure PDF generation time
- [ ] Test with large datasets (10,000+ records)
- [ ] Check memory usage
- [ ] Verify no memory leaks

#### **Cross-browser Testing**
- [ ] Test full app in Chrome (Windows)
- [ ] Test full app in Firefox (Windows)
- [ ] Test full app in Edge (Windows)
- [ ] Test full app in Safari (Mac) if available
- [ ] Test on mobile browsers
- [ ] Verify consistency across browsers

#### **Accessibility Testing**
- [ ] Test with screen reader (AR)
- [ ] Test with screen reader (EN)
- [ ] Test keyboard-only navigation (both languages)
- [ ] Test with high contrast mode
- [ ] Test with zoom (150%, 200%)
- [ ] Verify WCAG 2.1 AA compliance

#### **User Acceptance Testing**
- [ ] Setup UAT environment
- [ ] Recruit test users (AR speakers)
- [ ] Recruit test users (EN speakers)
- [ ] Create test scenarios
- [ ] Conduct UAT sessions
- [ ] Collect feedback
- [ ] Document issues
- [ ] Prioritize and fix UAT issues

#### **Translation Quality Assurance**
- [ ] Professional translator reviews all AR content
- [ ] Professional translator reviews all EN content
- [ ] Verify business terminology accuracy
- [ ] Check cultural appropriateness
- [ ] Verify tone consistency
- [ ] Fix any translation issues
- [ ] Get final approval on translations

#### **Acceptance Criteria**
- [ ] ✅ Database schema updated successfully
- [ ] ✅ All queries support language parameter
- [ ] ✅ Bilingual data entry working
- [ ] ✅ Search works across both languages
- [ ] ✅ No critical bugs
- [ ] ✅ Performance acceptable (<5% degradation)
- [ ] ✅ All regression tests passing
- [ ] ✅ UAT completed successfully
- [ ] ✅ Translation quality approved
- [ ] ✅ Documentation complete

#### **Sign-off**
- [ ] Developer sign-off
- [ ] QA team full approval
- [ ] Database administrator approval
- [ ] Professional translator approval
- [ ] Business stakeholders approval
- [ ] User representatives approval
- [ ] Technical lead approval
- [ ] Final stakeholder sign-off for Phase 6

---

## 📖 **PHASE 6: DOCUMENTATION & TRAINING** (Final Week)

### 📚 **6.1 User Documentation**
- [ ] Create user guide for language switching
- [ ] Document bilingual data entry
- [ ] Add screenshots for both languages
- [ ] Create video tutorial for language switching
- [ ] Update existing documentation with bilingual references
- [ ] Translate user guide itself (AR + EN versions)

### 👨‍💻 **6.2 Developer Documentation**
- [ ] Document i18n architecture
- [ ] Create component migration guide
- [ ] Document translation workflow
- [ ] Create troubleshooting guide
- [ ] Document common patterns
- [ ] Add code examples
- [ ] Document ICU message format usage

### 🎓 **6.3 Training Materials**
- [ ] Create PowerPoint presentation (bilingual)
- [ ] Prepare training agenda
- [ ] Create hands-on exercises
- [ ] Prepare FAQ document
- [ ] Create quick reference card
- [ ] Record training video

### 👥 **6.4 User Training**
- [ ] Schedule training sessions
- [ ] Conduct training for Arabic users
- [ ] Conduct training for English users
- [ ] Answer questions
- [ ] Collect feedback
- [ ] Provide ongoing support materials

### 📝 **6.5 Release Notes**
- [ ] Document all new features
- [ ] List all changes
- [ ] Document breaking changes (if any)
- [ ] Create migration guide for users
- [ ] Version bump (e.g., v1.0.0 → v2.0.0)
- [ ] Prepare changelog

### 🚀 **6.6 Deployment Planning**
- [ ] Create deployment checklist
- [ ] Plan rollout strategy (phased vs. big bang)
- [ ] Prepare rollback plan
- [ ] Schedule deployment window
- [ ] Notify users of upcoming changes
- [ ] Plan post-deployment monitoring

### 🧪 **6.7 PHASE 6 - QUALITY TESTING**

#### **Documentation Review**
- [ ] Review user guide for accuracy
- [ ] Review developer docs for completeness
- [ ] Test all code examples
- [ ] Verify all screenshots current
- [ ] Check for broken links
- [ ] Proofread all documents
- [ ] Get stakeholder approval on docs

#### **Training Validation**
- [ ] Conduct pilot training session
- [ ] Collect feedback from trainees
- [ ] Refine training materials
- [ ] Verify all exercises work
- [ ] Test training video quality
- [ ] Ensure materials available in both languages

#### **Deployment Readiness**
- [ ] Verify deployment checklist complete
- [ ] Test rollback procedure
- [ ] Verify backup strategy
- [ ] Test deployment in staging
- [ ] Verify all environments ready
- [ ] Confirm deployment team ready

#### **Acceptance Criteria**
- [ ] ✅ All documentation complete and approved
- [ ] ✅ Training materials prepared
- [ ] ✅ User training conducted
- [ ] ✅ Deployment plan approved
- [ ] ✅ Rollback plan tested
- [ ] ✅ All stakeholders trained

#### **Final Sign-off**
- [ ] Developer final sign-off
- [ ] QA team final approval
- [ ] Documentation team approval
- [ ] Training team approval
- [ ] Business stakeholders approval
- [ ] Executive sponsor approval
- [ ] ✅ **PROJECT COMPLETE - READY FOR PRODUCTION DEPLOYMENT**

---

## 🎯 **POST-DEPLOYMENT**

### 📊 **Week 1 Post-Deployment**
- [ ] Monitor application performance
- [ ] Monitor error logs
- [ ] Collect user feedback
- [ ] Address any critical issues immediately
- [ ] Track language usage metrics
- [ ] Monitor database performance

### 📊 **Week 2-4 Post-Deployment**
- [ ] Compile user feedback
- [ ] Identify improvement areas
- [ ] Plan minor enhancements
- [ ] Update translations based on feedback
- [ ] Optimize performance if needed
- [ ] Create knowledge base articles

### 📊 **Monthly Reviews**
- [ ] Review translation usage analytics
- [ ] Update translations as needed
- [ ] Add new translations for new features
- [ ] Maintain translation quality
- [ ] Gather ongoing user feedback

---

## 📈 **SUCCESS METRICS**

### Technical Metrics (Track these)
- [ ] 100% UI text uses i18n (no hardcoded strings)
- [ ] Language switch time <100ms
- [ ] Zero translation errors in logs
- [ ] All PDFs generate successfully in both languages
- [ ] Page load time <5% increase
- [ ] Zero data corruption from language switching

### User Metrics (Survey after deployment)
- [ ] 90%+ user satisfaction with language support
- [ ] 95%+ translation accuracy rating
- [ ] <5% users report translation issues
- [ ] 100% users can switch languages successfully
- [ ] 80%+ users find translations professional

### Business Metrics
- [ ] Enable 2+ new international markets
- [ ] Reduce onboarding time for English speakers by 50%
- [ ] Increase user base accessibility
- [ ] Support future expansion plans

---

## 📋 **SUMMARY CHECKLIST**

### Phase Completion Summary
- [ ] ✅ Phase 1: Foundation (Week 1-2) - COMPLETE
- [ ] ✅ Phase 2: Core Components (Week 3-4) - COMPLETE
- [ ] ✅ Phase 3: Feature Modules (Week 5-6) - COMPLETE
- [ ] ✅ Phase 4: Reports & PDFs (Week 7) - COMPLETE
- [ ] ✅ Phase 5: Database & Refinement (Week 8) - COMPLETE
- [ ] ✅ Phase 6: Documentation & Training (Final) - COMPLETE

### Final Deliverables
- [ ] ✅ Full bilingual application (AR + EN)
- [ ] ✅ RTL/LTR support complete
- [ ] ✅ All PDFs bilingual
- [ ] ✅ Database schema updated
- [ ] ✅ All documentation complete
- [ ] ✅ User training conducted
- [ ] ✅ All tests passing
- [ ] ✅ Production deployment complete

---

**Project Status**: 🚀 **READY TO BEGIN**

**Total Tasks**: 500+ checklist items
**Timeline**: 6-8 weeks
**Quality Gates**: 6 (one after each phase)
**Estimated Effort**: 95-135 hours

**Next Action**: Begin Phase 1 - Install dependencies

---

**Document Version**: 1.0
**Created**: October 17, 2025
**Last Updated**: October 17, 2025
**Status**: ✅ Ready for Implementation
