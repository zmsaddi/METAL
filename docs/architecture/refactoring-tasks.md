# Refactoring Task List

## Overview

This document provides a detailed, actionable task list for executing the Clean Architecture migration. Tasks are organized by priority and can be assigned to team members for parallel execution.

**Total Estimated Effort:** 10 weeks (2 developers)
**Task Format:** Each task includes estimated hours, dependencies, and acceptance criteria

---

## Task Status Legend

- 🔴 Not Started
- 🟡 In Progress
- 🟢 Completed
- ⚠️ Blocked

---

## Phase 1: Foundation (Week 1-2)

### Week 1: Domain Entities & Value Objects

#### Task 1.1: Create Core Entities
**Priority:** CRITICAL | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `domain/entities/Customer.js` (2h)
  - Properties: id, name, phone, email, address, balance
  - Methods: create(), addPayment(), hasOutstandingBalance()
  - Business validations
  - Unit tests

- [ ] Create `domain/entities/Supplier.js` (2h)
  - Properties: id, name, phone, email, address, balance
  - Methods: create(), recordPayment(), calculateBalance()
  - Business validations
  - Unit tests

- [ ] Create `domain/entities/Sheet.js` (3h)
  - Properties: id, batchId, sheetNumber, dimensions, weight, price, status
  - Methods: create(), updateDimensions(), calculateWeight(), markAsSold()
  - Complex business rules
  - Unit tests

- [ ] Create `domain/entities/Batch.js` (2h)
  - Properties: id, metalType, grade, finish, supplierId, purchaseDate, quantity
  - Methods: create(), addSheet(), updateQuantity()
  - Business validations
  - Unit tests

- [ ] Create `domain/entities/Invoice.js` (3h)
  - Properties: id, customerId, invoiceNumber, date, items, total, paid, status
  - Methods: create(), addItem(), calculateTotal(), recordPayment()
  - Complex calculations
  - Unit tests

- [ ] Create `domain/entities/InvoiceItem.js` (2h)
  - Properties: id, invoiceId, itemType, itemId, quantity, weight, unitPrice
  - Methods: create(), calculateTotal()
  - Unit tests

- [ ] Create `domain/entities/Payment.js` (1h)
  - Properties: id, type, amount, date, method, reference
  - Methods: create(), validate()
  - Unit tests

- [ ] Create `domain/entities/Expense.js` (1h)
  - Properties: id, categoryId, amount, description, date
  - Methods: create(), validate()
  - Unit tests

**Dependencies:** None

**Acceptance Criteria:**
- All entities have factory methods (create())
- All business rules are implemented
- 100% test coverage
- No external dependencies
- JSDoc documentation complete

---

#### Task 1.2: Create Value Objects
**Priority:** HIGH | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `domain/valueObjects/Money.js` (2h)
  - Immutable money representation
  - Currency and amount
  - Arithmetic operations (add, subtract, multiply)
  - Comparison methods
  - Unit tests

- [ ] Create `domain/valueObjects/Currency.js` (1h)
  - Code, symbol, name, exchange rate
  - Immutable
  - Validation
  - Unit tests

- [ ] Create `domain/valueObjects/Dimensions.js` (2h)
  - Width, length, thickness
  - Calculate area
  - Calculate weight (with density)
  - Immutable
  - Unit tests

- [ ] Create `domain/valueObjects/Weight.js` (1h)
  - Value and unit
  - Conversion methods
  - Unit tests

- [ ] Create `domain/valueObjects/Address.js` (1h)
  - Street, city, country, postal code
  - Format method
  - Unit tests

- [ ] Create `domain/valueObjects/Email.js` (0.5h)
  - Validated email
  - Unit tests

- [ ] Create `domain/valueObjects/PhoneNumber.js` (0.5h)
  - Validated phone
  - Format method
  - Unit tests

**Dependencies:** None

**Acceptance Criteria:**
- All value objects are immutable
- Validation logic implemented
- Equality comparison implemented
- 100% test coverage
- JSDoc documentation

---

#### Task 1.3: Define Repository Interfaces
**Priority:** CRITICAL | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `domain/repositories/ICustomerRepository.js` (1h)
  - findById, findAll, save, delete methods
  - JSDoc with parameter types and return types
  - Error specifications

- [ ] Create `domain/repositories/ISupplierRepository.js` (1h)
- [ ] Create `domain/repositories/ISheetRepository.js` (1h)
- [ ] Create `domain/repositories/IBatchRepository.js` (1h)
- [ ] Create `domain/repositories/IRemnantRepository.js` (1h)
- [ ] Create `domain/repositories/IInvoiceRepository.js` (1h)
- [ ] Create `domain/repositories/IInvoiceItemRepository.js` (0.5h)
- [ ] Create `domain/repositories/IPaymentRepository.js` (0.5h)
- [ ] Create `domain/repositories/IExpenseRepository.js` (0.5h)
- [ ] Create `domain/repositories/IExpenseCategoryRepository.js` (0.5h)
- [ ] Create `domain/repositories/IUserRepository.js` (1h)
- [ ] Create `domain/repositories/IMetalTypeRepository.js` (0.5h)
- [ ] Create `domain/repositories/IGradeRepository.js` (0.5h)
- [ ] Create `domain/repositories/IFinishRepository.js` (0.5h)
- [ ] Create `domain/repositories/ICompanyProfileRepository.js` (0.5h)

**Dependencies:** Task 1.1 (entities)

**Acceptance Criteria:**
- All methods documented with JSDoc
- Throw statements for unimplemented methods
- Clear error specifications
- Return type documentation

---

#### Task 1.4: Create Domain Services
**Priority:** HIGH | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `domain/services/PricingService.js` (4h)
  - calculateItemPrice(dimensions, pricePerKg)
  - calculateInvoiceTotal(items)
  - applyDiscount(total, discountAmount)
  - calculateTax(subtotal, taxRate)
  - Pure functions only
  - Unit tests

- [ ] Create `domain/services/InventoryCalculationService.js` (3h)
  - calculateSheetWeight(dimensions, density)
  - calculateTotalInventoryValue(sheets)
  - calculateRemnantArea(dimensions)
  - Unit tests

- [ ] Create `domain/services/ValidationService.js` (3h)
  - validateCustomerData(data)
  - validateInvoiceData(data)
  - validateSheetDimensions(dimensions)
  - checkUniqueEmail(email, repository)
  - Unit tests

- [ ] Create `domain/services/BalanceService.js` (2h)
  - calculateCustomerBalance(payments, invoices)
  - calculateSupplierBalance(payments, purchases)
  - Unit tests

**Dependencies:** Task 1.1, 1.2

**Acceptance Criteria:**
- All services are pure functions or stateless classes
- No external dependencies (except injected repositories)
- 100% test coverage
- Clear business logic documentation

---

### Week 2: Infrastructure Layer

#### Task 2.1: Refactor Database Configuration
**Priority:** HIGH | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Move `data/db/index.js` → `infrastructure/database/dexie/DexieDatabase.js` (2h)
  - Clean up configuration
  - Remove circular dependencies
  - Update imports

- [ ] Extract schema to `infrastructure/database/dexie/schema.js` (2h)
  - Separate schema definition
  - Version management
  - Documentation

- [ ] Extract migrations to `infrastructure/database/dexie/migrations/` (3h)
  - Create migration files
  - Version 1, 2, 3, 4 migrations
  - Test migration paths

- [ ] Create `infrastructure/database/IDatabaseAdapter.js` interface (1h)
  - Abstract database operations
  - Allow for future DB swaps

**Dependencies:** None

**Acceptance Criteria:**
- Database initializes correctly
- All migrations work
- No circular dependencies
- Clean separation of concerns

---

#### Task 2.2: Refactor Repository Implementations (Part 1)
**Priority:** CRITICAL | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Refactor `DexieBaseRepository` (3h)
  - Move to infrastructure
  - Implement proper error handling
  - Add logging
  - Generic type support

- [ ] Refactor `DexieCustomerRepository` (2h)
  - Implement ICustomerRepository
  - Move to infrastructure/database/repositories/
  - Update to use domain entities
  - Add entity mapping methods
  - Unit tests with mocks

- [ ] Refactor `DexieSupplierRepository` (2h)
  - Same as above

- [ ] Refactor `DexieSheetRepository` (2h)
  - Implement ISheetRepository
  - Complex queries
  - Unit tests

- [ ] Refactor `DexieBatchRepository` (2h)
  - Implement IBatchRepository
  - Unit tests

- [ ] Refactor `DexieRemnantRepository` (2h)
  - Implement IRemnantRepository
  - Unit tests

- [ ] Refactor `DexieInvoiceRepository` (2h)
  - Implement IInvoiceRepository
  - Complex relationships
  - Unit tests

- [ ] Refactor `DexieInvoiceItemRepository` (1h)
  - Implement IInvoiceItemRepository
  - Unit tests

**Dependencies:** Task 1.1 (entities), Task 1.3 (interfaces), Task 2.1 (database)

**Acceptance Criteria:**
- All repositories implement domain interfaces
- Proper entity mapping (DB records ↔ domain entities)
- Error handling with domain errors
- Unit tests with mocked database
- Integration tests with real database

---

#### Task 2.3: Refactor Repository Implementations (Part 2)
**Priority:** HIGH | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Refactor `DexiePaymentRepository` (1h)
- [ ] Refactor `DexieExpenseRepository` (1h)
- [ ] Refactor `DexieExpenseCategoryRepository` (1h)
- [ ] Create `DexieUserRepository` (2h)
  - Extract from services/database/users.js
  - Implement IUserRepository
  - Unit tests

- [ ] Refactor `DexieMetalTypeRepository` (0.5h)
- [ ] Refactor `DexieGradeRepository` (0.5h)
- [ ] Refactor `DexieFinishRepository` (0.5h)
- [ ] Create `DexieCompanyProfileRepository` (1h)
  - Extract from services/database/profile.js
  - Unit tests

**Dependencies:** Task 2.2

**Acceptance Criteria:**
- All repositories complete
- Consistent patterns across all implementations
- Full test coverage

---

#### Task 2.4: Move External Services to Infrastructure
**Priority:** MEDIUM | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Move PDF service to infrastructure (3h)
  - `infrastructure/external/pdf/JsPDFAdapter.js`
  - Refactor `services/pdf/pdfService.js`
  - Move templates
  - Create IPDFService interface
  - Unit tests

- [ ] Move storage service to infrastructure (2h)
  - `infrastructure/external/storage/IndexedDBStorageAdapter.js`
  - Refactor `services/storage/indexedDBStorage.js`
  - Create IStorageService interface
  - Unit tests

- [ ] Move logger to infrastructure (1h)
  - `infrastructure/logging/ConsoleLoggerAdapter.js`
  - Create ILogger interface

- [ ] Move security services (2h)
  - `infrastructure/security/EncryptionService.js`
  - `infrastructure/security/RateLimiter.js`

**Dependencies:** None

**Acceptance Criteria:**
- Services abstracted behind interfaces
- Easy to swap implementations
- Tests pass

---

## Phase 2: Application Layer (Week 3-4)

### Week 3: Use Cases (Part 1)

#### Task 3.1: Inventory Use Cases
**Priority:** CRITICAL | **Estimated:** 20 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `CreateSheetUseCase` (3h)
  - Constructor with repository dependencies
  - execute(dto) method
  - Business logic from InventoryTab
  - Error handling
  - Unit tests with mocked repositories

- [ ] Create `UpdateSheetUseCase` (2h)
  - Same structure
  - Unit tests

- [ ] Create `DeleteSheetUseCase` (2h)
  - Check for dependencies
  - Cascade logic
  - Unit tests

- [ ] Create `AddBatchUseCase` (3h)
  - Complex batch creation logic
  - Unit tests

- [ ] Create `UpdateBatchUseCase` (2h)
  - Unit tests

- [ ] Create `CreateRemnantUseCase` (3h)
  - Create remnant from sheet
  - Update parent sheet
  - Unit tests

- [ ] Create `GetInventoryStatsUseCase` (2h)
  - Calculate statistics
  - Unit tests

- [ ] Create `SearchSheetsUseCase` (2h)
  - Filter logic
  - Unit tests

- [ ] Create `GetBatchesBySheetUseCase` (1h)
  - Simple query
  - Unit tests

**Dependencies:** Task 1.1 (entities), Task 1.3 (interfaces), Task 2.2 (repositories)

**Acceptance Criteria:**
- Each use case has single responsibility
- Constructor injection for dependencies
- Proper error handling
- 100% unit test coverage
- No direct infrastructure dependencies

---

#### Task 3.2: Sales Use Cases
**Priority:** CRITICAL | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `CreateInvoiceUseCase` (5h)
  - Complex invoice creation
  - Handle items
  - Update inventory
  - Transaction management
  - Unit tests

- [ ] Create `AddInvoiceItemUseCase` (3h)
  - Add item to existing invoice
  - Recalculate totals
  - Unit tests

- [ ] Create `RemoveInvoiceItemUseCase` (2h)
  - Remove item
  - Recalculate totals
  - Unit tests

- [ ] Create `ProcessPaymentUseCase` (3h)
  - Record payment
  - Update invoice status
  - Update customer balance
  - Unit tests

- [ ] Create `CancelInvoiceUseCase` (2h)
  - Cancel invoice
  - Restore inventory
  - Unit tests

- [ ] Create `GenerateInvoiceNumberUseCase` (1h)
  - Generate unique invoice number
  - Unit tests

**Dependencies:** Task 1.1, Task 2.2

**Acceptance Criteria:**
- Complex business logic properly encapsulated
- Transaction consistency
- Full test coverage

---

#### Task 3.3: Customer & Supplier Use Cases
**Priority:** HIGH | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `CreateCustomerUseCase` (2h)
- [ ] Create `UpdateCustomerUseCase` (1.5h)
- [ ] Create `DeleteCustomerUseCase` (1.5h)
- [ ] Create `GetCustomersUseCase` (1h)
- [ ] Create `RecordCustomerPaymentUseCase` (2h)
- [ ] Create `CreateSupplierUseCase` (2h)
- [ ] Create `UpdateSupplierUseCase` (1h)
- [ ] Create `DeleteSupplierUseCase` (1h)
- [ ] Create `RecordSupplierPaymentUseCase` (2h)

**Dependencies:** Task 1.1, Task 2.2

**Acceptance Criteria:**
- Standard CRUD operations
- Payment recording updates balances
- Tests pass

---

### Week 4: Use Cases (Part 2) & DTOs

#### Task 4.1: Settings Use Cases
**Priority:** MEDIUM | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `UpdateCompanyProfileUseCase` (2h)
- [ ] Create `CreateUserUseCase` (2h)
- [ ] Create `UpdateUserUseCase` (1.5h)
- [ ] Create `DeleteUserUseCase` (1h)
- [ ] Create `ChangePasswordUseCase` (2h)
- [ ] Create `ManageCurrencyUseCase` (1.5h)
- [ ] Create `ManageMetalTypesUseCase` (1h)
- [ ] Create `ManagePaymentMethodsUseCase` (1h)

**Dependencies:** Task 1.1, Task 2.3

**Acceptance Criteria:**
- Settings changes validated
- Tests complete

---

#### Task 4.2: Report Use Cases
**Priority:** MEDIUM | **Estimated:** 10 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `GenerateSalesReportUseCase` (3h)
  - Extract from ReportsTab
  - Complex aggregations
  - Unit tests

- [ ] Create `GenerateInventoryReportUseCase` (2.5h)
  - Stock calculations
  - Unit tests

- [ ] Create `GenerateFinancialReportUseCase` (3h)
  - Revenue, expenses, profit
  - Unit tests

- [ ] Create `ExportReportToPDFUseCase` (1.5h)
  - Use PDF service
  - Unit tests

**Dependencies:** Task 1.1, Task 2.2, Task 2.4

**Acceptance Criteria:**
- Reports generate correctly
- Performance acceptable
- Tests pass

---

#### Task 4.3: Create DTOs
**Priority:** HIGH | **Estimated:** 10 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create input DTOs (5h)
  - CreateSheetDTO
  - UpdateSheetDTO
  - CreateInvoiceDTO
  - CreateCustomerDTO
  - CreateSupplierDTO
  - PaymentDTO
  - etc.
  - Validation methods
  - fromRequest() factory methods

- [ ] Create output/response DTOs (5h)
  - SheetResponseDTO
  - InvoiceResponseDTO
  - CustomerResponseDTO
  - ReportDataDTO
  - etc.
  - fromEntity() factory methods
  - Serialization methods

**Dependencies:** Task 1.1 (entities)

**Acceptance Criteria:**
- DTOs are plain objects (no business logic)
- Validation logic included
- Conversion methods (entity ↔ DTO)
- JSDoc documentation

---

#### Task 4.4: Create Application Services
**Priority:** MEDIUM | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `ReportGeneratorService` (3h)
  - Coordinate report generation
  - Format data for reports
  - Unit tests

- [ ] Create `PDFExportService` (2h)
  - Wrapper for PDF infrastructure
  - Common export logic
  - Unit tests

- [ ] Create `NotificationService` (2h)
  - User notifications
  - Success/error messages
  - Unit tests

- [ ] Create `ValidationCoordinatorService` (1h)
  - Coordinate multiple validators
  - Unit tests

**Dependencies:** Task 2.4 (external services)

**Acceptance Criteria:**
- Services coordinate multiple use cases
- Application-level concerns only
- Tests pass

---

## Phase 3: Split Large Components (Week 5-6)

### Week 5: Critical Component Splits

#### Task 5.1: Split InventoryTab (2,854 lines)
**Priority:** CRITICAL | **Estimated:** 24 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `InventoryViewModel` (4h)
  - Extract all business logic from InventoryTab
  - Inject use cases via constructor
  - Methods: loadSheets, createSheet, addBatch, etc.
  - Unit tests

- [ ] Create `useInventoryViewModel` hook (2h)
  - React hook wrapper
  - State management
  - Effect hooks for loading data

- [ ] Create `InventoryPage.jsx` (3h)
  - Main container (200 lines max)
  - Tab management
  - Use ViewModel hook
  - Delegate to child components

- [ ] Create `SheetsList.jsx` (3h)
  - Display sheets table (250 lines max)
  - Pagination
  - Actions (edit, delete, view batches)
  - Unit tests

- [ ] Create `SheetFilters.jsx` (2h)
  - Filter controls (150 lines max)
  - Search, metal type, thickness, quantity
  - Unit tests

- [ ] Create `CreateSheetDialog.jsx` (3h)
  - Sheet creation form (200 lines max)
  - Validation
  - Call ViewModel method
  - Unit tests

- [ ] Create `BatchDialog.jsx` (4h)
  - Batch management (300 lines max)
  - List batches
  - Add/edit batch
  - Complex UI
  - Unit tests

- [ ] Create `RemnantsList.jsx` (2h)
  - Display remnants (250 lines max)
  - Similar to SheetsList
  - Unit tests

- [ ] Create `InventoryStats.jsx` (1h)
  - Statistics cards (100 lines max)
  - Unit tests

**Dependencies:** Task 3.1 (inventory use cases)

**Acceptance Criteria:**
- All components under 300 lines
- Clear separation of concerns
- ViewModel contains all logic
- Components are presentational
- Tests pass
- Old InventoryTab.jsx can be deleted

---

#### Task 5.2: Split SettingsTab (2,568 lines)
**Priority:** HIGH | **Estimated:** 24 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `SettingsViewModel` (5h)
  - Extract logic from SettingsTab
  - Methods for each settings section
  - Unit tests

- [ ] Create `useSettingsViewModel` hook (2h)
  - React hook wrapper
  - State management

- [ ] Create `SettingsPage.jsx` (2h)
  - Tab container (200 lines max)
  - Route to sections

- [ ] Create `CompanyProfileSection.jsx` (4h)
  - Company info form (300 lines max)
  - Logo upload
  - Validation
  - Unit tests

- [ ] Create `CurrencySettings.jsx` (3h)
  - Currency CRUD (250 lines max)
  - Primary/secondary selection
  - Unit tests

- [ ] Create `MetalTypesSettings.jsx` (3h)
  - Metal types, grades, finishes (300 lines max)
  - Unit tests

- [ ] Create `UserManagement.jsx` (4h)
  - User CRUD (400 lines max)
  - Password changes
  - Role management
  - Unit tests

- [ ] Create `DatabaseSettings.jsx` (3h)
  - Backup/restore (250 lines max)
  - Reset functionality
  - Unit tests

- [ ] Create reusable setting components (2h)
  - SettingRow, EditableField
  - Reduce duplication

**Dependencies:** Task 4.1 (settings use cases)

**Acceptance Criteria:**
- All components under 400 lines (UserManagement exception)
- Reusable components created
- Tests pass
- Old SettingsTab.jsx deleted

---

#### Task 5.3: Split SalesTab (1,618 lines)
**Priority:** HIGH | **Estimated:** 20 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `SalesViewModel` (4h)
  - Extract sales logic
  - Invoice creation workflow
  - Unit tests

- [ ] Create `useSalesViewModel` hook (2h)

- [ ] Create `SalesPage.jsx` (2h)
  - Main container (200 lines max)

- [ ] Create `SalesList.jsx` (3h)
  - Sales table (250 lines max)
  - Filters
  - Actions
  - Unit tests

- [ ] Create `CreateInvoiceWizard.jsx` (5h)
  - Multi-step wizard (300 lines max)
  - Step navigation
  - Validation
  - Unit tests

- [ ] Create step components (4h)
  - InvoiceStepOne (customer & date)
  - InvoiceStepTwo (items)
  - InvoiceStepThree (totals & payment)
  - Each ~200 lines
  - Unit tests

**Dependencies:** Task 3.2 (sales use cases)

**Acceptance Criteria:**
- Wizard works smoothly
- All steps under 200 lines
- Tests pass
- Old SalesTab.jsx deleted

---

### Week 6: Medium Priority Component Splits

#### Task 6.1: Split ReportsTab (1,308 lines)
**Priority:** MEDIUM | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `ReportsViewModel` (3h)
- [ ] Create `useReportsViewModel` hook (1h)
- [ ] Create `ReportsPage.jsx` (2h)
- [ ] Create `SalesReport.jsx` (3h)
- [ ] Create `InventoryReport.jsx` (2h)
- [ ] Create `FinancialReport.jsx` (3h)
- [ ] Create `ReportFilters.jsx` (1h)
- [ ] Create `ReportChart.jsx` (1h)

**Dependencies:** Task 4.2 (report use cases)

**Acceptance Criteria:**
- Reports display correctly
- All components under 300 lines
- Tests pass

---

#### Task 6.2: Split SuppliersTab (1,032 lines)
**Priority:** MEDIUM | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `SuppliersViewModel` (2h)
- [ ] Create `useSuppliersViewModel` hook (1h)
- [ ] Create `SuppliersPage.jsx` (2h)
- [ ] Create `SuppliersList.jsx` (2.5h)
- [ ] Create `SupplierForm.jsx` (2h)
- [ ] Create `SupplierDetails.jsx` (1.5h)
- [ ] Create `PaymentHistory.jsx` (1h)

**Dependencies:** Task 3.3 (supplier use cases)

**Acceptance Criteria:**
- All components under 300 lines
- Tests pass

---

#### Task 6.3: Split CustomersTab (881 lines)
**Priority:** MEDIUM | **Estimated:** 10 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `CustomersViewModel` (2h)
- [ ] Create `useCustomersViewModel` hook (1h)
- [ ] Create `CustomersPage.jsx` (2h)
- [ ] Create `CustomersList.jsx` (2.5h)
- [ ] Create `CustomerForm.jsx` (1.5h)
- [ ] Create `CustomerDetails.jsx` (1h)

**Dependencies:** Task 3.3 (customer use cases)

**Acceptance Criteria:**
- All components under 300 lines
- Tests pass

---

## Phase 4: Presentation Layer & DI (Week 7-8)

### Week 7: Dependency Injection Setup

#### Task 7.1: Setup DI Container
**Priority:** CRITICAL | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Choose/implement DI library (2h)
  - Evaluate options (InversifyJS, Awilix, custom)
  - Install and configure

- [ ] Create DI container (4h)
  - `presentation/di/container.js`
  - Register all repositories
  - Register all use cases
  - Register all view models
  - Register infrastructure services

- [ ] Create DI React context (2h)
  - `shared/contexts/DIContext.jsx`
  - Provider component

- [ ] Create `useInjection` hook (1h)
  - `shared/hooks/useInjection.js`
  - Type-safe resolution

- [ ] Update App.jsx to provide DI context (1h)

- [ ] Write integration tests (2h)
  - Test dependency resolution
  - Test circular dependency detection

**Dependencies:** All use cases, repositories, view models

**Acceptance Criteria:**
- All dependencies can be resolved
- No circular dependencies
- Type-safe injection
- Tests pass

---

#### Task 7.2: Refactor Remaining Components
**Priority:** MEDIUM | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Split ExpensesTab (4h)
  - ExpensesPage + 4 components
  - ViewModel + hook

- [ ] Split PaymentsTab (4h)
  - PaymentsPage + 4 components
  - ViewModel + hook

- [ ] Refactor Dashboard (3h)
  - Extract DashboardViewModel
  - Update to use DI
  - Minor component splits if needed

- [ ] Refactor AuthPages (2h)
  - Update to use DI
  - Extract AuthViewModel

- [ ] Update all existing components to use DI (3h)
  - Replace direct imports with useInjection
  - Update tests

**Dependencies:** Task 7.1 (DI container)

**Acceptance Criteria:**
- No direct infrastructure imports in presentation layer
- All components use DI
- Tests pass

---

### Week 8: Shared Components & Final Refactoring

#### Task 8.1: Create Reusable Shared Components
**Priority:** HIGH | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Create `DataTable` component (5h)
  - Replaces all table implementations
  - Built-in pagination
  - Sorting
  - Filtering
  - Customizable columns
  - Action buttons
  - Unit tests
  - Storybook story

- [ ] Create `FilterPanel` component (3h)
  - Reusable filter UI
  - Dynamic fields
  - Reset functionality
  - URL persistence option
  - Unit tests
  - Storybook story

- [ ] Create `StatsCard` component (2h)
  - Dashboard statistics
  - Trend indicators
  - Click actions
  - Unit tests
  - Storybook story

- [ ] Enhance `FormDialog` component (2h)
  - Better validation integration
  - Loading states
  - Error handling
  - Unit tests

- [ ] Create `useCrud` hook (2h)
  - Generic CRUD operations
  - Reduce duplication
  - Unit tests

- [ ] Create `useViewModel` hook (2h)
  - Generic ViewModel pattern
  - State management
  - Loading/error handling

**Dependencies:** None

**Acceptance Criteria:**
- Components highly reusable
- Well documented
- Storybook stories created
- Tests pass
- Used in at least 3 places each

---

#### Task 8.2: Replace Implementations with Shared Components
**Priority:** HIGH | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Replace all table implementations with DataTable (6h)
  - Update 15+ components
  - Customize columns
  - Test each replacement

- [ ] Replace filter implementations with FilterPanel (3h)
  - Update 10+ components
  - Configure filters
  - Test

- [ ] Replace stats implementations with StatsCard (2h)
  - Update 8+ components
  - Test

- [ ] Use useCrud hook where applicable (1h)
  - Reduce duplication

**Dependencies:** Task 8.1

**Acceptance Criteria:**
- Code duplication reduced by 40%+
- Consistent UI across app
- Tests pass
- No regressions

---

## Phase 5: Cleanup & Optimization (Week 9)

### Week 9: Remove Old Code & Optimize

#### Task 9.1: Remove Deprecated Files
**Priority:** HIGH | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Delete old service files (2h)
  - `services/database/index.js`
  - `services/database/currencies.js`
  - `services/database/users.js`
  - `services/database/profile.js`
  - `services/database/metalTypes.js`
  - `services/database/paymentMethods.js`
  - `services/database/services.js`
  - Ensure no imports remain

- [ ] Delete old data layer files (2h)
  - `data/db/index.js` (moved to infrastructure)
  - `data/repositories/*` (moved to infrastructure)
  - Update all imports

- [ ] Delete old component files (2h)
  - `features/inventory/InventoryTab.jsx`
  - `features/settings/SettingsTab.jsx`
  - `features/sales/SalesTab.jsx`
  - `features/reports/ReportsTab.jsx`
  - `features/suppliers/SuppliersTab.jsx`
  - `features/customers/CustomersTab.jsx`
  - `features/expenses/ExpensesTab.jsx`
  - `features/payments/PaymentsTab.jsx`
  - Update all imports and routes

- [ ] Clean up empty directories (1h)
  - Remove empty folders
  - Update .gitignore if needed

- [ ] Update all imports throughout codebase (1h)
  - Search for old import paths
  - Replace with new paths
  - Run build to catch errors

**Dependencies:** All previous tasks

**Acceptance Criteria:**
- No old files remain
- No broken imports
- Build succeeds
- All tests pass

---

#### Task 9.2: Code Quality Improvements
**Priority:** MEDIUM | **Estimated:** 12 hours | **Status:** 🔴

**Subtasks:**
- [ ] Run ESLint and fix all violations (3h)
  - Fix all auto-fixable issues
  - Manually fix remaining issues
  - Update ESLint rules if needed

- [ ] Run Prettier on entire codebase (1h)
  - Consistent formatting

- [ ] Remove unused imports (2h)
  - Use IDE or tool to find unused imports
  - Remove across all files

- [ ] Remove dead code (3h)
  - Identify unused functions/components
  - Safe to remove if no references
  - Remove

- [ ] Optimize imports (2h)
  - Consolidate related imports
  - Use barrel exports
  - Improve tree-shaking

- [ ] Add missing JSDoc comments (1h)
  - Document public APIs
  - Add parameter/return types

**Dependencies:** Task 9.1

**Acceptance Criteria:**
- Zero ESLint errors
- Zero unused imports
- Consistent code style
- Improved bundle size

---

#### Task 9.3: Performance Optimization
**Priority:** MEDIUM | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Optimize React renders (3h)
  - Add React.memo where appropriate
  - Use useCallback for functions
  - Use useMemo for computed values
  - Measure before/after with React DevTools

- [ ] Optimize database queries (2h)
  - Add indexes if missing
  - Batch operations where possible
  - Use transactions for multiple operations

- [ ] Lazy load routes (2h)
  - Split code by route
  - Use React.lazy and Suspense
  - Measure bundle size improvements

- [ ] Optimize bundle size (1h)
  - Analyze with webpack-bundle-analyzer
  - Remove large unused dependencies
  - Use lighter alternatives if available

**Dependencies:** None

**Acceptance Criteria:**
- Render performance improved
- Database queries faster
- Bundle size reduced by 20%+
- No performance regressions

---

## Phase 6: Testing & Documentation (Week 10)

### Week 10: Final Testing & Documentation

#### Task 10.1: Write Missing Tests
**Priority:** HIGH | **Estimated:** 20 hours | **Status:** 🔴

**Subtasks:**
- [ ] Write domain entity tests (4h)
  - 100% coverage for all entities
  - Test business rules

- [ ] Write domain service tests (2h)
  - Test all pure functions

- [ ] Write use case tests (6h)
  - Test all use cases with mocks
  - Test error cases
  - Test edge cases

- [ ] Write repository tests (4h)
  - Unit tests with mocked DB
  - Integration tests with real DB

- [ ] Write component tests (4h)
  - React Testing Library
  - Test user interactions
  - Test rendering

**Dependencies:** All implementation tasks

**Acceptance Criteria:**
- Overall coverage > 80%
- Domain layer coverage 100%
- Application layer coverage > 95%
- All critical paths tested

---

#### Task 10.2: Write Documentation
**Priority:** HIGH | **Estimated:** 16 hours | **Status:** 🔴

**Subtasks:**
- [ ] Write Architecture Decision Records (ADRs) (4h)
  - Why Clean Architecture
  - Why Dexie for database
  - Why MVVM for presentation
  - DI container choice
  - Component structure decisions

- [ ] Write API documentation (4h)
  - Document all use cases
  - Input/output specifications
  - Error cases
  - Examples

- [ ] Write developer onboarding guide (3h)
  - Project setup
  - Architecture overview
  - How to add new features
  - Coding standards
  - Testing guidelines

- [ ] Write migration guide (2h)
  - Summary of changes
  - How to find code in new structure
  - Common patterns

- [ ] Create component storybook (3h)
  - Add stories for shared components
  - Visual documentation
  - Usage examples

**Dependencies:** All implementation tasks

**Acceptance Criteria:**
- All documentation complete
- Clear and accurate
- Examples provided
- Developer feedback incorporated

---

#### Task 10.3: CI/CD & Quality Gates
**Priority:** HIGH | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Setup CI/CD pipeline (3h)
  - GitHub Actions or similar
  - Run tests on PR
  - Run linter
  - Build check

- [ ] Add quality gates (2h)
  - Minimum test coverage
  - No ESLint errors
  - No TypeScript errors (if applicable)
  - Bundle size limit

- [ ] Add pre-commit hooks (2h)
  - Run linter
  - Run type check
  - Run affected tests
  - Prevent commits with errors

- [ ] Setup architecture tests (1h)
  - Test layer dependencies
  - Test file size limits
  - Fail build on violations

**Dependencies:** All implementation tasks

**Acceptance Criteria:**
- CI/CD pipeline running
- Quality gates enforced
- Pre-commit hooks working
- Architecture violations caught automatically

---

#### Task 10.4: Final Review & Launch
**Priority:** CRITICAL | **Estimated:** 8 hours | **Status:** 🔴

**Subtasks:**
- [ ] Code review entire codebase (3h)
  - Check for consistency
  - Check for best practices
  - Check for security issues

- [ ] Manual testing (3h)
  - Test all features
  - Test edge cases
  - Test error handling
  - Cross-browser testing

- [ ] Performance testing (1h)
  - Measure load times
  - Measure render times
  - Compare with baseline

- [ ] Create release notes (1h)
  - Summary of changes
  - Breaking changes
  - Migration steps if needed

**Dependencies:** All other tasks

**Acceptance Criteria:**
- All features working
- No critical bugs
- Performance acceptable
- Ready for production

---

## Summary

### Total Task Breakdown

| Phase | Tasks | Estimated Hours | Weeks |
|-------|-------|----------------|-------|
| Phase 1: Foundation | 4 | 48 | 2 |
| Phase 2: Application Layer | 7 | 72 | 2 |
| Phase 3: Split Components | 6 | 106 | 2 |
| Phase 4: Presentation & DI | 4 | 56 | 2 |
| Phase 5: Cleanup | 3 | 28 | 1 |
| Phase 6: Testing & Docs | 4 | 52 | 1 |
| **Total** | **28 tasks** | **362 hours** | **10 weeks** |

### Resource Allocation

**2 Developers, 40 hours/week each:**
- Total: 80 hours/week
- 10 weeks = 800 hours available
- Required: 362 hours
- Buffer: 438 hours (54%)

**Comfortable schedule with buffer for:**
- Unexpected issues
- Code reviews
- Meetings
- Bug fixes
- Learning curve

### Critical Path

```
Entities → Interfaces → Repositories → Use Cases → ViewModels → Components
```

Any delay in earlier phases will cascade to later phases.

### Risk Mitigation

1. **Parallel tracks:** Multiple developers can work on different features simultaneously after foundation is complete
2. **Incremental delivery:** Each phase delivers working software
3. **Testing throughout:** Tests written alongside code, not at the end
4. **Regular reviews:** Daily standups, weekly progress reviews
5. **Documentation as you go:** Don't leave documentation for the end

### Success Metrics

Track these metrics weekly:

- [ ] Number of tasks completed
- [ ] Test coverage percentage
- [ ] Number of files over 300 lines
- [ ] Number of dependency violations
- [ ] Build time
- [ ] Bundle size
- [ ] Code duplication percentage

---

## Next Steps

1. **Immediate:**
   - Create project board with all tasks
   - Assign tasks to team members
   - Setup git branch structure
   - Schedule kickoff meeting

2. **Week 1 Kickoff:**
   - Review this document
   - Clarify any questions
   - Start with Task 1.1 (entities)
   - Setup development environment

3. **Daily:**
   - Morning standup (15 min)
   - Focused development time
   - Code review before merge
   - Update task status

4. **Weekly:**
   - Progress review meeting
   - Demo completed work
   - Adjust plan if needed
   - Celebrate wins

Good luck with the refactoring! This is a significant undertaking, but following this structured approach will ensure success.
