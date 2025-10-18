# Component Mapping: Current → Clean Architecture

## Overview

This document provides a comprehensive mapping from the current codebase structure to the target Clean Architecture. Use this as a reference during migration to understand where each piece of code should move.

---

## Legend

- **Status:**
  - 🔴 To be created
  - 🟡 To be refactored/moved
  - 🟢 Already exists (needs minor updates)
  - 🔵 To be split into multiple files

---

## 1. Domain Layer Mapping

### 1.1 Entities (🔴 To be created from scratch)

All entities need to be extracted from existing code and created as pure domain objects.

| Target Location | Source (extract from) | Lines | Status | Priority |
|----------------|----------------------|-------|--------|----------|
| `domain/entities/Customer.js` | `features/customers/CustomersTab.jsx` | ~100 | 🔴 | HIGH |
| `domain/entities/Supplier.js` | `features/suppliers/SuppliersTab.jsx` | ~100 | 🔴 | HIGH |
| `domain/entities/Sheet.js` | `features/inventory/InventoryTab.jsx` | ~150 | 🔴 | CRITICAL |
| `domain/entities/Batch.js` | `features/inventory/InventoryTab.jsx` | ~120 | 🔴 | CRITICAL |
| `domain/entities/Remnant.js` | `features/inventory/InventoryTab.jsx` | ~100 | 🔴 | HIGH |
| `domain/entities/Invoice.js` | `features/sales/SalesTab.jsx` | ~150 | 🔴 | CRITICAL |
| `domain/entities/InvoiceItem.js` | `features/sales/SalesTab.jsx` | ~80 | 🔴 | HIGH |
| `domain/entities/Payment.js` | `features/payments/PaymentsTab.jsx` | ~80 | 🔴 | MEDIUM |
| `domain/entities/Expense.js` | `features/expenses/ExpensesTab.jsx` | ~60 | 🔴 | MEDIUM |
| `domain/entities/User.js` | `features/settings/SettingsTab.jsx` | ~100 | 🔴 | HIGH |
| `domain/entities/CompanyProfile.js` | `features/settings/SettingsTab.jsx` | ~80 | 🔴 | MEDIUM |
| `domain/entities/MetalType.js` | `features/settings/SettingsTab.jsx` | ~50 | 🔴 | LOW |
| `domain/entities/Grade.js` | `features/settings/SettingsTab.jsx` | ~50 | 🔴 | LOW |
| `domain/entities/Finish.js` | `features/settings/SettingsTab.jsx` | ~50 | 🔴 | LOW |

### 1.2 Value Objects (🔴 To be created)

| Target Location | Purpose | Status | Priority |
|----------------|---------|--------|----------|
| `domain/valueObjects/Money.js` | Immutable money representation with currency | 🔴 | HIGH |
| `domain/valueObjects/Currency.js` | Currency with code, symbol, rate | 🔴 | HIGH |
| `domain/valueObjects/Dimensions.js` | Width, length, thickness | 🔴 | CRITICAL |
| `domain/valueObjects/Weight.js` | Weight with unit | 🔴 | HIGH |
| `domain/valueObjects/Address.js` | Structured address | 🔴 | LOW |
| `domain/valueObjects/PhoneNumber.js` | Validated phone number | 🔴 | LOW |
| `domain/valueObjects/Email.js` | Validated email | 🔴 | LOW |

### 1.3 Repository Interfaces (🔴 To be created)

All interfaces need to be defined. Existing repositories will implement these.

| Target Location | Current Repository | Status | Priority |
|----------------|-------------------|--------|----------|
| `domain/repositories/ICustomerRepository.js` | `data/repositories/CustomersRepository.js` | 🔴 | HIGH |
| `domain/repositories/ISupplierRepository.js` | `data/repositories/SuppliersRepository.js` | 🔴 | HIGH |
| `domain/repositories/ISheetRepository.js` | `data/repositories/SheetsRepository.js` | 🔴 | CRITICAL |
| `domain/repositories/IBatchRepository.js` | `data/repositories/BatchesRepository.js` | 🔴 | CRITICAL |
| `domain/repositories/IRemnantRepository.js` | `data/repositories/RemnantsRepository.js` | 🔴 | HIGH |
| `domain/repositories/IInvoiceRepository.js` | `data/repositories/InvoicesRepository.js` | 🔴 | CRITICAL |
| `domain/repositories/IInvoiceItemRepository.js` | `data/repositories/InvoiceItemsRepository.js` | 🔴 | HIGH |
| `domain/repositories/IPaymentRepository.js` | `data/repositories/PaymentsRepository.js` | 🔴 | MEDIUM |
| `domain/repositories/IExpenseRepository.js` | `data/repositories/ExpensesRepository.js` | 🔴 | MEDIUM |
| `domain/repositories/IExpenseCategoryRepository.js` | `data/repositories/ExpenseCategoriesRepository.js` | 🔴 | LOW |
| `domain/repositories/IUserRepository.js` | N/A (in services/database/users.js) | 🔴 | HIGH |
| `domain/repositories/IMetalTypeRepository.js` | `data/repositories/MetalTypesRepository.js` | 🔴 | LOW |
| `domain/repositories/IGradeRepository.js` | `data/repositories/GradesRepository.js` | 🔴 | LOW |
| `domain/repositories/IFinishRepository.js` | `data/repositories/FinishesRepository.js` | 🔴 | LOW |

### 1.4 Domain Services (🔴 To be created)

Extract pure business logic into domain services.

| Target Location | Extract from | Purpose | Status | Priority |
|----------------|--------------|---------|--------|----------|
| `domain/services/PricingService.js` | `features/sales/SalesTab.jsx` | Calculate prices, totals, taxes | 🔴 | HIGH |
| `domain/services/InventoryCalculationService.js` | `features/inventory/InventoryTab.jsx` | Calculate weights, quantities | 🔴 | HIGH |
| `domain/services/ValidationService.js` | Multiple files | Business rule validations | 🔴 | HIGH |
| `domain/services/BalanceService.js` | `features/customers/`, `features/suppliers/` | Calculate balances | 🔴 | MEDIUM |
| `domain/services/ReportCalculationService.js` | `features/reports/ReportsTab.jsx` | Report calculations | 🔴 | MEDIUM |

---

## 2. Application Layer Mapping

### 2.1 Use Cases (🔴 To be created)

Extract business workflows from components into use cases.

#### Inventory Use Cases

| Target Location | Extract from | Lines | Status | Priority |
|----------------|--------------|-------|--------|----------|
| `application/useCases/inventory/CreateSheetUseCase.js` | `features/inventory/InventoryTab.jsx` (handleAddSheet) | ~80 | 🔴 | CRITICAL |
| `application/useCases/inventory/UpdateSheetUseCase.js` | `features/inventory/InventoryTab.jsx` (handleUpdateSheet) | ~60 | 🔴 | HIGH |
| `application/useCases/inventory/DeleteSheetUseCase.js` | `features/inventory/InventoryTab.jsx` (handleDeleteSheet) | ~40 | 🔴 | HIGH |
| `application/useCases/inventory/AddBatchUseCase.js` | `features/inventory/InventoryTab.jsx` (handleAddBatch) | ~80 | 🔴 | CRITICAL |
| `application/useCases/inventory/UpdateBatchUseCase.js` | `features/inventory/InventoryTab.jsx` (handleUpdateBatch) | ~60 | 🔴 | HIGH |
| `application/useCases/inventory/CreateRemnantUseCase.js` | `features/inventory/InventoryTab.jsx` (handleAddRemnant) | ~70 | 🔴 | HIGH |
| `application/useCases/inventory/GetInventoryStatsUseCase.js` | `features/inventory/InventoryTab.jsx` (stats calculations) | ~50 | 🔴 | MEDIUM |
| `application/useCases/inventory/SearchSheetsUseCase.js` | `features/inventory/InventoryTab.jsx` (filter logic) | ~40 | 🔴 | MEDIUM |

#### Sales Use Cases

| Target Location | Extract from | Lines | Status | Priority |
|----------------|--------------|-------|--------|----------|
| `application/useCases/sales/CreateInvoiceUseCase.js` | `features/sales/SalesTab.jsx` (handleCreateSale) | ~150 | 🔴 | CRITICAL |
| `application/useCases/sales/AddInvoiceItemUseCase.js` | `features/sales/SalesTab.jsx` (handleAddItem) | ~80 | 🔴 | HIGH |
| `application/useCases/sales/RemoveInvoiceItemUseCase.js` | `features/sales/SalesTab.jsx` (handleRemoveItem) | ~40 | 🔴 | MEDIUM |
| `application/useCases/sales/ProcessPaymentUseCase.js` | `features/sales/SalesTab.jsx` (payment processing) | ~60 | 🔴 | HIGH |
| `application/useCases/sales/CancelInvoiceUseCase.js` | `features/sales/SalesTab.jsx` (handleDeleteSale) | ~50 | 🔴 | MEDIUM |
| `application/useCases/sales/GenerateInvoiceNumberUseCase.js` | `services/database/index.js` (generateInvoiceNumber) | ~30 | 🔴 | LOW |

#### Customer Use Cases

| Target Location | Extract from | Lines | Status | Priority |
|----------------|--------------|-------|--------|----------|
| `application/useCases/customers/CreateCustomerUseCase.js` | `features/customers/CustomersTab.jsx` | ~60 | 🔴 | HIGH |
| `application/useCases/customers/UpdateCustomerUseCase.js` | `features/customers/CustomersTab.jsx` | ~50 | 🔴 | HIGH |
| `application/useCases/customers/DeleteCustomerUseCase.js` | `features/customers/CustomersTab.jsx` | ~40 | 🔴 | MEDIUM |
| `application/useCases/customers/GetCustomersUseCase.js` | `features/customers/CustomersTab.jsx` | ~30 | 🔴 | HIGH |
| `application/useCases/customers/RecordCustomerPaymentUseCase.js` | `features/payments/PaymentsTab.jsx` | ~60 | 🔴 | HIGH |

#### Supplier Use Cases

| Target Location | Extract from | Lines | Status | Priority |
|----------------|--------------|-------|--------|----------|
| `application/useCases/suppliers/CreateSupplierUseCase.js` | `features/suppliers/SuppliersTab.jsx` | ~60 | 🔴 | HIGH |
| `application/useCases/suppliers/UpdateSupplierUseCase.js` | `features/suppliers/SuppliersTab.jsx` | ~50 | 🔴 | HIGH |
| `application/useCases/suppliers/DeleteSupplierUseCase.js` | `features/suppliers/SuppliersTab.jsx` | ~40 | 🔴 | MEDIUM |
| `application/useCases/suppliers/RecordSupplierPaymentUseCase.js` | `features/suppliers/SuppliersTab.jsx` | ~70 | 🔴 | HIGH |

#### Settings Use Cases

| Target Location | Extract from | Lines | Status | Priority |
|----------------|--------------|-------|--------|----------|
| `application/useCases/settings/UpdateCompanyProfileUseCase.js` | `features/settings/SettingsTab.jsx` | ~80 | 🔴 | MEDIUM |
| `application/useCases/settings/CreateUserUseCase.js` | `features/settings/SettingsTab.jsx` | ~70 | 🔴 | HIGH |
| `application/useCases/settings/UpdateUserUseCase.js` | `features/settings/SettingsTab.jsx` | ~60 | 🔴 | MEDIUM |
| `application/useCases/settings/ChangePasswordUseCase.js` | `features/settings/SettingsTab.jsx` | ~50 | 🔴 | HIGH |
| `application/useCases/settings/ManageCurrencyUseCase.js` | `features/settings/SettingsTab.jsx` | ~60 | 🔴 | MEDIUM |
| `application/useCases/settings/ManageMetalTypesUseCase.js` | `features/settings/SettingsTab.jsx` | ~50 | 🔴 | LOW |
| `application/useCases/settings/ManagePaymentMethodsUseCase.js` | `features/settings/SettingsTab.jsx` | ~50 | 🔴 | LOW |

#### Report Use Cases

| Target Location | Extract from | Lines | Status | Priority |
|----------------|--------------|-------|--------|----------|
| `application/useCases/reports/GenerateSalesReportUseCase.js` | `features/reports/ReportsTab.jsx` | ~100 | 🔴 | MEDIUM |
| `application/useCases/reports/GenerateInventoryReportUseCase.js` | `features/reports/ReportsTab.jsx` | ~80 | 🔴 | MEDIUM |
| `application/useCases/reports/GenerateFinancialReportUseCase.js` | `features/reports/ReportsTab.jsx` | ~90 | 🔴 | MEDIUM |
| `application/useCases/reports/ExportReportToPDFUseCase.js` | `features/reports/ReportsTab.jsx` | ~60 | 🔴 | LOW |

### 2.2 DTOs (🔴 To be created)

| Target Location | Purpose | Status | Priority |
|----------------|---------|--------|----------|
| `application/dto/CreateSheetDTO.js` | Input for CreateSheetUseCase | 🔴 | HIGH |
| `application/dto/SheetResponseDTO.js` | Output from sheet operations | 🔴 | HIGH |
| `application/dto/CreateInvoiceDTO.js` | Input for CreateInvoiceUseCase | 🔴 | HIGH |
| `application/dto/InvoiceResponseDTO.js` | Output from invoice operations | 🔴 | HIGH |
| `application/dto/CreateCustomerDTO.js` | Input for customer creation | 🔴 | HIGH |
| `application/dto/CustomerResponseDTO.js` | Output for customer operations | 🔴 | HIGH |
| `application/dto/PaymentDTO.js` | Payment information | 🔴 | MEDIUM |
| `application/dto/ReportFilterDTO.js` | Report filter criteria | 🔴 | MEDIUM |

### 2.3 Application Services (🟡 Refactor existing)

| Target Location | Current Location | Action | Status | Priority |
|----------------|------------------|--------|--------|----------|
| `application/services/ReportGeneratorService.js` | Extract from `features/reports/ReportsTab.jsx` | Create new | 🔴 | MEDIUM |
| `application/services/PDFExportService.js` | Refactor `services/pdf/pdfService.js` | Move & refactor | 🟡 | MEDIUM |
| `application/services/NotificationService.js` | Create new | Create | 🔴 | LOW |
| `application/services/ValidationCoordinatorService.js` | Coordinate validators | Create | 🔴 | LOW |

---

## 3. Infrastructure Layer Mapping

### 3.1 Database Configuration (🟡 Move & refactor)

| Target Location | Current Location | Action | Status | Priority |
|----------------|------------------|--------|--------|----------|
| `infrastructure/database/dexie/DexieDatabase.js` | `data/db/index.js` | Move & rename | 🟡 | HIGH |
| `infrastructure/database/dexie/schema.js` | `data/db/index.js` (extract schema) | Extract | 🔴 | HIGH |
| `infrastructure/database/dexie/migrations/` | `data/db/index.js` (extract migrations) | Extract | 🔴 | MEDIUM |

### 3.2 Repository Implementations (🟡 Move & refactor)

| Target Location | Current Location | Changes Needed | Status | Priority |
|----------------|------------------|----------------|--------|----------|
| `infrastructure/database/repositories/DexieCustomerRepository.js` | `data/repositories/CustomersRepository.js` | Rename, implement interface | 🟡 | HIGH |
| `infrastructure/database/repositories/DexieSupplierRepository.js` | `data/repositories/SuppliersRepository.js` | Rename, implement interface | 🟡 | HIGH |
| `infrastructure/database/repositories/DexieSheetRepository.js` | `data/repositories/SheetsRepository.js` | Rename, implement interface | 🟡 | CRITICAL |
| `infrastructure/database/repositories/DexieBatchRepository.js` | `data/repositories/BatchesRepository.js` | Rename, implement interface | 🟡 | CRITICAL |
| `infrastructure/database/repositories/DexieRemnantRepository.js` | `data/repositories/RemnantsRepository.js` | Rename, implement interface | 🟡 | HIGH |
| `infrastructure/database/repositories/DexieInvoiceRepository.js` | `data/repositories/InvoicesRepository.js` | Rename, implement interface | 🟡 | CRITICAL |
| `infrastructure/database/repositories/DexieInvoiceItemRepository.js` | `data/repositories/InvoiceItemsRepository.js` | Rename, implement interface | 🟡 | HIGH |
| `infrastructure/database/repositories/DexiePaymentRepository.js` | `data/repositories/PaymentsRepository.js` | Rename, implement interface | 🟡 | MEDIUM |
| `infrastructure/database/repositories/DexieExpenseRepository.js` | `data/repositories/ExpensesRepository.js` | Rename, implement interface | 🟡 | MEDIUM |
| `infrastructure/database/repositories/DexieExpenseCategoryRepository.js` | `data/repositories/ExpenseCategoriesRepository.js` | Rename, implement interface | 🟡 | LOW |
| `infrastructure/database/repositories/DexieMetalTypeRepository.js` | `data/repositories/MetalTypesRepository.js` | Rename, implement interface | 🟡 | LOW |
| `infrastructure/database/repositories/DexieGradeRepository.js` | `data/repositories/GradesRepository.js` | Rename, implement interface | 🟡 | LOW |
| `infrastructure/database/repositories/DexieFinishRepository.js` | `data/repositories/FinishesRepository.js` | Rename, implement interface | 🟡 | LOW |
| `infrastructure/database/repositories/DexieBaseRepository.js` | `data/repositories/BaseRepository.js` | Move & rename | 🟡 | HIGH |

### 3.3 External Services (🟡 Move & refactor)

| Target Location | Current Location | Action | Status | Priority |
|----------------|------------------|--------|--------|----------|
| `infrastructure/external/pdf/JsPDFAdapter.js` | `services/pdf/pdfService.js` | Move & refactor | 🟡 | MEDIUM |
| `infrastructure/external/pdf/templates/InvoicePDFTemplate.js` | `services/pdf/templates/invoicePDF.js` | Move | 🟡 | MEDIUM |
| `infrastructure/external/pdf/templates/BatchPDFTemplate.js` | `services/pdf/templates/batchPDF.js` | Move | 🟡 | MEDIUM |
| `infrastructure/external/pdf/templates/StatementPDFTemplate.js` | `services/pdf/templates/statementPDF.js` | Move | 🟡 | MEDIUM |
| `infrastructure/external/storage/IndexedDBStorageAdapter.js` | `services/storage/indexedDBStorage.js` | Move & refactor | 🟡 | LOW |
| `infrastructure/logging/ConsoleLoggerAdapter.js` | `services/logger/index.js` | Move & refactor | 🟡 | LOW |

### 3.4 Other Infrastructure (🟡 Move)

| Target Location | Current Location | Action | Status | Priority |
|----------------|------------------|--------|--------|----------|
| `infrastructure/security/EncryptionService.js` | `services/security/encryption.js` | Move | 🟡 | LOW |
| `infrastructure/security/RateLimiter.js` | `services/security/rateLimiter.js` | Move | 🟡 | LOW |

---

## 4. Presentation Layer Mapping

### 4.1 Inventory Feature (🔵 Split 2,854 → ~1,800 lines)

**Current:** `features/inventory/InventoryTab.jsx` (2,854 lines)

**Target Structure:**

| New Component | Lines | Extracted From (lines) | Responsibility | Status | Priority |
|--------------|-------|----------------------|----------------|--------|----------|
| `presentation/pages/inventory/InventoryPage.jsx` | 200 | Lines 1-200 | Main container, tab management | 🔵 | CRITICAL |
| `presentation/pages/inventory/components/SheetsList.jsx` | 250 | Lines 500-800 | Display sheets table | 🔵 | CRITICAL |
| `presentation/pages/inventory/components/SheetFilters.jsx` | 150 | Lines 200-350 | Filter controls (full sheets) | 🔵 | HIGH |
| `presentation/pages/inventory/components/CreateSheetDialog.jsx` | 200 | Lines 800-1000 | Sheet creation form | 🔵 | CRITICAL |
| `presentation/pages/inventory/components/BatchDialog.jsx` | 300 | Lines 1000-1300 | Batch management dialog | 🔵 | CRITICAL |
| `presentation/pages/inventory/components/BatchList.jsx` | 200 | Lines 1300-1500 | Display batches for sheet | 🔵 | HIGH |
| `presentation/pages/inventory/components/RemnantsList.jsx` | 250 | Lines 1500-1750 | Display remnants table | 🔵 | HIGH |
| `presentation/pages/inventory/components/RemnantFilters.jsx` | 150 | Lines 1750-1900 | Filter controls (remnants) | 🔵 | MEDIUM |
| `presentation/pages/inventory/components/InventoryStats.jsx` | 100 | Lines 1900-2000 | Statistics cards | 🔵 | MEDIUM |

**ViewModels & Hooks:**
- `presentation/viewModels/InventoryViewModel.js` (200 lines) - Extract business logic
- `presentation/hooks/useInventoryViewModel.js` (150 lines) - React hook wrapper

### 4.2 Settings Feature (🔵 Split 2,568 → ~2,000 lines)

**Current:** `features/settings/SettingsTab.jsx` (2,568 lines)

**Target Structure:**

| New Component | Lines | Extracted From (lines) | Responsibility | Status | Priority |
|--------------|-------|----------------------|----------------|--------|----------|
| `presentation/pages/settings/SettingsPage.jsx` | 200 | Lines 1-200 | Tab container | 🔵 | HIGH |
| `presentation/pages/settings/components/CompanyProfileSection.jsx` | 300 | Lines 200-500 | Company info & logo | 🔵 | MEDIUM |
| `presentation/pages/settings/components/CurrencySettings.jsx` | 250 | Lines 500-750 | Currency management | 🔵 | MEDIUM |
| `presentation/pages/settings/components/MetalTypesSettings.jsx` | 300 | Lines 750-1050 | Metal types, grades, finishes | 🔵 | LOW |
| `presentation/pages/settings/components/PaymentMethodsSettings.jsx` | 200 | Lines 1050-1250 | Payment methods | 🔵 | LOW |
| `presentation/pages/settings/components/ServiceTypesSettings.jsx` | 200 | Lines 1250-1450 | Service types | 🔵 | LOW |
| `presentation/pages/settings/components/UserManagement.jsx` | 400 | Lines 1450-1850 | User CRUD, password changes | 🔵 | HIGH |
| `presentation/pages/settings/components/DatabaseSettings.jsx` | 250 | Lines 1850-2100 | Backup, restore, reset | 🔵 | MEDIUM |
| `presentation/pages/settings/components/common/SettingRow.jsx` | 100 | Extract pattern | Reusable setting row | 🔴 | MEDIUM |
| `presentation/pages/settings/components/common/EditableField.jsx` | 100 | Extract pattern | Inline editing field | 🔴 | MEDIUM |

**ViewModels & Hooks:**
- `presentation/viewModels/SettingsViewModel.js` (250 lines)
- `presentation/hooks/useSettingsViewModel.js` (150 lines)

### 4.3 Sales Feature (🔵 Split 1,618 → ~1,400 lines)

**Current:** `features/sales/SalesTab.jsx` (1,618 lines)

**Target Structure:**

| New Component | Lines | Extracted From (lines) | Responsibility | Status | Priority |
|--------------|-------|----------------------|----------------|--------|----------|
| `presentation/pages/sales/SalesPage.jsx` | 200 | Lines 1-200 | Main container | 🔵 | HIGH |
| `presentation/pages/sales/components/SalesList.jsx` | 250 | Lines 200-450 | Sales table | 🔵 | HIGH |
| `presentation/pages/sales/components/CreateInvoiceWizard.jsx` | 300 | Lines 450-750 | Multi-step wizard | 🔵 | CRITICAL |
| `presentation/pages/sales/components/InvoiceStepOne.jsx` | 200 | Lines 750-950 | Customer & basic info | 🔵 | HIGH |
| `presentation/pages/sales/components/InvoiceStepTwo.jsx` | 250 | Lines 950-1200 | Items selection | 🔵 | HIGH |
| `presentation/pages/sales/components/InvoiceStepThree.jsx` | 200 | Lines 1200-1400 | Totals & payment | 🔵 | HIGH |
| `presentation/pages/sales/components/InvoiceDetails.jsx` | 250 | Keep existing | View invoice details | 🟢 | MEDIUM |
| `presentation/pages/sales/components/ItemsSelection.jsx` | 200 | Keep existing (minor refactor) | Items form | 🟡 | MEDIUM |

**ViewModels & Hooks:**
- `presentation/viewModels/SalesViewModel.js` (200 lines)
- `presentation/hooks/useSalesViewModel.js` (150 lines)

### 4.4 Reports Feature (🔵 Split 1,308 → ~1,000 lines)

**Current:** `features/reports/ReportsTab.jsx` (1,308 lines)

**Target Structure:**

| New Component | Lines | Extracted From (lines) | Responsibility | Status | Priority |
|--------------|-------|----------------------|----------------|--------|----------|
| `presentation/pages/reports/ReportsPage.jsx` | 200 | Lines 1-200 | Main container | 🔵 | MEDIUM |
| `presentation/pages/reports/components/SalesReport.jsx` | 250 | Lines 200-450 | Sales report section | 🔵 | MEDIUM |
| `presentation/pages/reports/components/InventoryReport.jsx` | 200 | Lines 450-650 | Inventory report | 🔵 | MEDIUM |
| `presentation/pages/reports/components/FinancialReport.jsx` | 250 | Lines 650-900 | Financial summary | 🔵 | MEDIUM |
| `presentation/pages/reports/components/ReportFilters.jsx` | 150 | Lines 900-1050 | Date range & filters | 🔵 | LOW |
| `presentation/pages/reports/components/ReportChart.jsx` | 150 | Lines 1050-1200 | Charts display | 🔵 | LOW |

**ViewModels & Hooks:**
- `presentation/viewModels/ReportsViewModel.js` (200 lines)
- `presentation/hooks/useReportsViewModel.js` (100 lines)

### 4.5 Suppliers Feature (🔵 Split 1,032 → ~800 lines)

**Current:** `features/suppliers/SuppliersTab.jsx` (1,032 lines)

**Target Structure:**

| New Component | Lines | Extracted From | Responsibility | Status | Priority |
|--------------|-------|----------------|----------------|--------|----------|
| `presentation/pages/suppliers/SuppliersPage.jsx` | 200 | Lines 1-200 | Main container | 🔵 | MEDIUM |
| `presentation/pages/suppliers/components/SuppliersList.jsx` | 250 | Lines 200-450 | Suppliers table | 🔵 | MEDIUM |
| `presentation/pages/suppliers/components/SupplierForm.jsx` | 200 | Lines 450-650 | Create/edit form | 🔵 | MEDIUM |
| `presentation/pages/suppliers/components/SupplierDetails.jsx` | 200 | Lines 650-850 | Supplier details view | 🔵 | LOW |
| `presentation/pages/suppliers/components/PaymentHistory.jsx` | 150 | Lines 850-1000 | Payment history | 🔵 | LOW |

### 4.6 Customers Feature (🟡 Refactor 881 → ~700 lines)

**Current:** `features/customers/CustomersTab.jsx` (881 lines)

**Target Structure:**

| New Component | Lines | Extracted From | Responsibility | Status | Priority |
|--------------|-------|----------------|----------------|--------|----------|
| `presentation/pages/customers/CustomersPage.jsx` | 200 | Lines 1-200 | Main container | 🟡 | MEDIUM |
| `presentation/pages/customers/components/CustomersList.jsx` | 250 | Lines 200-450 | Customers table | 🟡 | MEDIUM |
| `presentation/pages/customers/components/CustomerForm.jsx` | 200 | Lines 450-650 | Create/edit form | 🟡 | MEDIUM |
| `presentation/pages/customers/components/CustomerDetails.jsx` | 150 | Lines 650-800 | Customer details | 🟡 | LOW |

### 4.7 Expenses Feature (🟡 Refactor 772 → ~600 lines)

**Current:** `features/expenses/ExpensesTab.jsx` (772 lines)

**Target Structure:**

| New Component | Lines | Responsibility | Status | Priority |
|--------------|-------|----------------|--------|----------|
| `presentation/pages/expenses/ExpensesPage.jsx` | 200 | Main container | 🟡 | LOW |
| `presentation/pages/expenses/components/ExpensesList.jsx` | 200 | Expenses table | 🟡 | LOW |
| `presentation/pages/expenses/components/ExpenseForm.jsx` | 150 | Create/edit form | 🟡 | LOW |
| `presentation/pages/expenses/components/CategoryManagement.jsx` | 150 | Manage categories | 🟡 | LOW |

### 4.8 Payments Feature (🟡 Refactor 722 → ~600 lines)

**Current:** `features/payments/PaymentsTab.jsx` (722 lines)

**Target Structure:**

| New Component | Lines | Responsibility | Status | Priority |
|--------------|-------|----------------|--------|----------|
| `presentation/pages/payments/PaymentsPage.jsx` | 200 | Main container | 🟡 | LOW |
| `presentation/pages/payments/components/PaymentsList.jsx` | 200 | Payments table | 🟡 | LOW |
| `presentation/pages/payments/components/PaymentForm.jsx` | 150 | Record payment | 🟡 | LOW |
| `presentation/pages/payments/components/PaymentFilters.jsx` | 150 | Filter controls | 🟡 | LOW |

### 4.9 Dashboard Feature (🟢 Minor refactor)

**Current:** `features/dashboard/Dashboard.jsx` (484 lines)

**Target:** Keep mostly as-is, extract some logic to ViewModel

| Component | Status | Action |
|-----------|--------|--------|
| `presentation/pages/dashboard/DashboardPage.jsx` | 🟢 | Rename, minor refactor |
| `presentation/viewModels/DashboardViewModel.js` | 🔴 | Create for business logic |

### 4.10 Auth Feature (🟢 Keep as-is)

**Current:** `features/auth/` (already small)

| Component | Status | Action |
|-----------|--------|--------|
| `presentation/pages/auth/LoginPage.jsx` | 🟢 | Minor updates |
| `presentation/pages/auth/Login.jsx` | 🟢 | Keep |

---

## 5. Shared Layer Mapping

### 5.1 Components (🟢 Mostly keep, enhance)

| Current Location | Target Location | Action | Status |
|-----------------|-----------------|--------|--------|
| `shared/components/common/` | `shared/components/` | Keep structure | 🟢 |
| `shared/components/common/forms/UnifiedFormDialog.jsx` | `shared/components/forms/FormDialog.jsx` | Rename | 🟡 |
| `shared/components/common/forms/UnifiedFormField.jsx` | `shared/components/forms/FormField.jsx` | Rename | 🟡 |
| `shared/components/common/dialogs/UnifiedConfirmDialog.jsx` | `shared/components/dialogs/ConfirmDialog.jsx` | Rename | 🟡 |

**New shared components to create:**

| New Component | Purpose | Status | Priority |
|--------------|---------|--------|----------|
| `shared/components/DataTable.jsx` | Reusable data table with pagination | 🔴 | HIGH |
| `shared/components/FilterPanel.jsx` | Reusable filter panel | 🔴 | HIGH |
| `shared/components/StatsCard.jsx` | Statistics card component | 🔴 | MEDIUM |
| `shared/components/SearchBar.jsx` | Enhanced search bar | 🟡 | MEDIUM |

### 5.2 Hooks (🟢 Keep, add new)

| Current Location | Target Location | Action | Status |
|-----------------|-----------------|--------|--------|
| `shared/hooks/index.js` | `shared/hooks/` | Keep all existing | 🟢 |
| `shared/hooks/useErrorHandler.js` | `shared/hooks/useErrorHandler.js` | Keep | 🟢 |
| `shared/hooks/usePrint.js` | `shared/hooks/usePrint.js` | Keep | 🟢 |

**New hooks to create:**

| New Hook | Purpose | Status | Priority |
|---------|---------|--------|----------|
| `shared/hooks/useInjection.js` | DI container hook | 🔴 | CRITICAL |
| `shared/hooks/useCrud.js` | Generic CRUD operations | 🔴 | HIGH |
| `shared/hooks/useViewModel.js` | Generic ViewModel hook | 🔴 | HIGH |

### 5.3 Utilities (🟢 Keep)

| Current Location | Status | Action |
|-----------------|--------|--------|
| `shared/utils/formatters.js` | 🟢 | Keep |
| `shared/utils/displayHelpers.js` | 🟢 | Keep |
| All other utils | 🟢 | Keep as-is |

---

## 6. Services to Deprecate/Remove

These files will be replaced by clean architecture layers:

| Current Location | Replacement | Action | Priority |
|-----------------|-------------|--------|----------|
| `services/database/index.js` | Use cases + repositories | DELETE after migration | HIGH |
| `services/database/currencies.js` | CurrencyUseCase + CurrencyRepository | DELETE | MEDIUM |
| `services/database/users.js` | UserUseCase + UserRepository | DELETE | MEDIUM |
| `services/database/profile.js` | ProfileUseCase + ProfileRepository | DELETE | LOW |
| `services/database/metalTypes.js` | MetalTypesUseCase + Repository | DELETE | LOW |
| `services/database/paymentMethods.js` | PaymentMethodsUseCase + Repository | DELETE | LOW |
| `services/database/services.js` | ServicesUseCase + Repository | DELETE | LOW |

---

## 7. Migration Order

### Phase 1: Foundation (Week 1-2)
1. Create domain entities (all)
2. Define repository interfaces (all)
3. Create value objects
4. Implement domain services

### Phase 2: Infrastructure (Week 2-3)
1. Move database configuration
2. Refactor repositories to implement interfaces
3. Move external services (PDF, storage)

### Phase 3: Application (Week 3-4)
1. Create use cases (inventory first)
2. Create DTOs
3. Create application services

### Phase 4: Split Components (Week 5-6)
1. **Priority 1 (CRITICAL):**
   - InventoryTab → 8 components
   - Sales CreateInvoiceWizard

2. **Priority 2 (HIGH):**
   - SettingsTab → 9 components
   - SalesTab → remaining components

3. **Priority 3 (MEDIUM):**
   - ReportsTab → 6 components
   - SuppliersTab → 5 components
   - CustomersTab → 4 components

4. **Priority 4 (LOW):**
   - ExpensesTab → 4 components
   - PaymentsTab → 4 components

### Phase 5: ViewModels & DI (Week 7-8)
1. Create ViewModels for all features
2. Create presentation hooks
3. Setup DI container
4. Update components to use DI

### Phase 6: Cleanup (Week 9-10)
1. Remove deprecated service files
2. Remove duplicate code
3. Update imports throughout
4. Run tests and fix issues

---

## 8. Tracking Progress

Use this checklist to track migration progress:

### Domain Layer
- [ ] Customer entity
- [ ] Supplier entity
- [ ] Sheet entity
- [ ] Batch entity
- [ ] Remnant entity
- [ ] Invoice entity
- [ ] InvoiceItem entity
- [ ] Payment entity
- [ ] Expense entity
- [ ] User entity
- [ ] Money value object
- [ ] Currency value object
- [ ] Dimensions value object
- [ ] All repository interfaces
- [ ] Domain services

### Application Layer
- [ ] All inventory use cases (8)
- [ ] All sales use cases (6)
- [ ] All customer use cases (5)
- [ ] All supplier use cases (4)
- [ ] All settings use cases (7)
- [ ] All report use cases (4)
- [ ] All DTOs
- [ ] Application services

### Infrastructure Layer
- [ ] Database configuration moved
- [ ] All repositories refactored (14)
- [ ] PDF service moved
- [ ] Storage service moved
- [ ] Logger moved

### Presentation Layer
- [ ] InventoryPage split (9 components)
- [ ] SettingsPage split (10 components)
- [ ] SalesPage split (7 components)
- [ ] ReportsPage split (6 components)
- [ ] SuppliersPage split (5 components)
- [ ] CustomersPage split (4 components)
- [ ] ExpensesPage split (4 components)
- [ ] PaymentsPage split (4 components)
- [ ] All ViewModels created (8)
- [ ] All hooks created
- [ ] DI container setup

### Cleanup
- [ ] Old service files removed
- [ ] All imports updated
- [ ] Tests passing
- [ ] Documentation updated

---

## Summary Statistics

### Code Distribution

**Current:**
- Total lines: ~32,000
- Largest file: 2,854 lines (InventoryTab)
- Files over 1,000 lines: 5
- Files over 500 lines: 12

**Target:**
- Total lines: ~35,000 (increased due to better structure)
- Largest file: <300 lines
- Files over 300 lines: 0
- Average component size: ~150 lines

### File Count

**Current:**
- Components: ~30
- Services: ~20
- Repositories: 14
- Total files: ~100

**Target:**
- Components: ~80 (split + new)
- Entities: 14
- Use Cases: ~40
- Repositories: 14 interfaces + 14 implementations
- ViewModels: 8
- DTOs: 15
- Total files: ~200

**Quality Improvement:**
- Code duplication: 30% → <10%
- Test coverage: <50% → >80%
- Cyclomatic complexity: 35+ → <10
- Dependency violations: 50+ → 0

This comprehensive mapping provides a clear roadmap for the entire refactoring process!
