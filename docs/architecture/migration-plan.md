# Clean Architecture Migration Plan

## Executive Summary

This document outlines a comprehensive plan to refactor the Metal Sheets Management System from its current mixed architecture to a proper Clean Architecture implementation. The current codebase has approximately 32,000+ lines of code with significant architectural debt, particularly in oversized components (InventoryTab: 2,854 lines, SettingsTab: 2,568 lines) and unclear separation of concerns.

## Current Architecture Analysis

### Existing Structure

```
src/
├── data/              # Database & repositories (Partially Clean)
│   ├── db/           # Dexie database configuration
│   └── repositories/ # Repository pattern implementations
├── features/         # Feature modules (UI-heavy, business logic mixed)
│   ├── auth/
│   ├── customers/
│   ├── dashboard/
│   ├── expenses/
│   ├── inventory/    # CRITICAL: 2,854 lines
│   ├── payments/
│   ├── reports/
│   ├── sales/        # 1,618 lines
│   ├── settings/     # CRITICAL: 2,568 lines
│   └── suppliers/
├── services/         # Mixed concerns (business logic + infrastructure)
│   ├── auth/
│   ├── database/     # Should be application/use cases
│   ├── errorHandler/
│   ├── logger/
│   ├── pdf/
│   ├── performance/
│   ├── security/
│   ├── storage/
│   └── validation/
├── shared/           # Cross-cutting concerns (Good structure)
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── i18n/
│   ├── theme/
│   └── utils/
├── presentation/     # Layout components
│   ├── App.jsx
│   └── layouts/
└── routes/          # Routing logic
```

### Existing Clean Architecture Folders (EMPTY)

These folders exist but are completely unused:
- `src/domain/` (entities, repositories, valueObjects)
- `src/application/` (dto, services, useCases)
- `src/infrastructure/` (database, external, repositories)

### Critical Issues Identified

#### 1. Massive Component Files
- **InventoryTab.jsx**: 2,854 lines - manages sheets, batches, remnants, filters, dialogs, forms
- **SettingsTab.jsx**: 2,568 lines - manages company profile, users, services, currencies, metals, payment methods
- **SalesTab.jsx**: 1,618 lines - manages sales, invoices, customers, items
- **ReportsTab.jsx**: 1,308 lines - generates reports, charts, exports
- **SuppliersTab.jsx**: 1,032 lines - manages suppliers, payments, balances

#### 2. Violated Clean Architecture Principles

**Dependency Rule Violations:**
- UI components directly import from `@services/database` (17+ files)
- UI components directly access repositories (InventoryTab, Dashboard, Reports)
- Business logic embedded in React components
- Services layer mixes application logic with infrastructure

**Example Violations:**
```javascript
// InventoryTab.jsx - Direct repository access
import batchesRepository from '@data/repositories/BatchesRepository';
import sheetsRepository from '@data/repositories/SheetsRepository';

// SettingsTab.jsx - Direct service imports
import {
  getCompanyProfile, updateCompanyProfile,
  getServiceTypes, updateServiceType,
  getCurrencies, addCurrency,
  getMetalTypes, addMetalType,
  // ... 20+ more service imports
} from '@services/database';
```

#### 3. Mixed Concerns in Services Layer

`src/services/database/index.js` acts as a "God Service" that:
- Exports IndexedDB storage functions
- Exports repository wrappers
- Contains business logic
- Mixes application services with infrastructure

#### 4. Lack of Abstraction

- No interfaces/contracts for repositories
- Direct Dexie database coupling throughout
- No dependency injection
- Hard-coded dependencies
- Missing domain entities

#### 5. Duplicate Code Patterns

**Repeated across multiple components:**
- CRUD form dialogs (10+ implementations)
- Table with pagination (8+ implementations)
- Filter logic (6+ implementations)
- Validation patterns
- Error handling
- Loading states management
- Success/error alerts

#### 6. Testing Challenges

- Components too large to unit test effectively
- Business logic mixed with UI makes testing difficult
- No clear boundaries for mocking
- Direct database dependencies in UI

## Target Clean Architecture

### Layer Structure

```
src/
├── domain/                    # Business Layer (Pure)
│   ├── entities/             # Business entities
│   │   ├── Customer.js
│   │   ├── Supplier.js
│   │   ├── Sheet.js
│   │   ├── Batch.js
│   │   ├── Invoice.js
│   │   ├── Payment.js
│   │   ├── Expense.js
│   │   └── User.js
│   ├── repositories/         # Repository interfaces (contracts)
│   │   ├── ICustomerRepository.js
│   │   ├── ISupplierRepository.js
│   │   ├── ISheetRepository.js
│   │   ├── IBatchRepository.js
│   │   ├── IInvoiceRepository.js
│   │   └── ...
│   ├── valueObjects/         # Value objects
│   │   ├── Money.js
│   │   ├── Currency.js
│   │   ├── Dimensions.js
│   │   ├── Weight.js
│   │   └── Address.js
│   └── services/            # Domain services (pure business logic)
│       ├── PricingService.js
│       ├── InventoryCalculationService.js
│       └── ValidationService.js
│
├── application/              # Application Layer
│   ├── useCases/            # Use case implementations
│   │   ├── inventory/
│   │   │   ├── CreateSheetUseCase.js
│   │   │   ├── AddBatchUseCase.js
│   │   │   ├── UpdateSheetUseCase.js
│   │   │   └── DeleteSheetUseCase.js
│   │   ├── sales/
│   │   │   ├── CreateInvoiceUseCase.js
│   │   │   ├── ProcessPaymentUseCase.js
│   │   │   └── CancelInvoiceUseCase.js
│   │   ├── customers/
│   │   ├── suppliers/
│   │   └── expenses/
│   ├── dto/                 # Data Transfer Objects
│   │   ├── CreateSheetDTO.js
│   │   ├── InvoiceDTO.js
│   │   └── CustomerDTO.js
│   └── services/           # Application services
│       ├── ReportGeneratorService.js
│       ├── PDFExportService.js
│       └── NotificationService.js
│
├── infrastructure/          # Infrastructure Layer
│   ├── database/           # Database implementations
│   │   ├── dexie/         # Dexie-specific code
│   │   │   ├── DexieDatabase.js
│   │   │   ├── migrations/
│   │   │   └── schema.js
│   │   └── repositories/  # Concrete repository implementations
│   │       ├── DexieCustomerRepository.js
│   │       ├── DexieSupplierRepository.js
│   │       └── ...
│   ├── external/          # External services
│   │   ├── pdf/
│   │   │   ├── JsPDFService.js
│   │   │   └── templates/
│   │   └── storage/
│   │       └── IndexedDBStorageAdapter.js
│   └── adapters/         # Infrastructure adapters
│       └── LoggerAdapter.js
│
├── presentation/           # Presentation Layer (UI)
│   ├── pages/            # Page-level components (max 300 lines)
│   │   ├── inventory/
│   │   │   ├── InventoryPage.jsx
│   │   │   └── components/
│   │   │       ├── SheetsList.jsx
│   │   │       ├── SheetFilters.jsx
│   │   │       ├── SheetForm.jsx
│   │   │       ├── BatchDialog.jsx
│   │   │       ├── RemnantsList.jsx
│   │   │       └── InventoryStats.jsx
│   │   ├── settings/
│   │   │   ├── SettingsPage.jsx
│   │   │   └── components/
│   │   │       ├── CompanyProfileSection.jsx
│   │   │       ├── CurrencySettings.jsx
│   │   │       ├── MetalTypesSettings.jsx
│   │   │       ├── PaymentMethodsSettings.jsx
│   │   │       ├── ServiceTypesSettings.jsx
│   │   │       ├── UserManagement.jsx
│   │   │       └── DatabaseSettings.jsx
│   │   ├── sales/
│   │   │   ├── SalesPage.jsx
│   │   │   └── components/
│   │   │       ├── SalesList.jsx
│   │   │       ├── CreateInvoiceWizard.jsx
│   │   │       ├── InvoiceDetails.jsx
│   │   │       └── ItemsSelection.jsx
│   │   └── ...
│   ├── layouts/          # Layout components
│   ├── components/       # Reusable UI components
│   │   ├── common/
│   │   ├── forms/
│   │   └── dialogs/
│   ├── hooks/           # Presentation hooks
│   │   ├── useInventoryViewModel.js
│   │   ├── useSalesViewModel.js
│   │   └── useSettingsViewModel.js
│   └── viewModels/      # ViewModels (MVVM pattern)
│       ├── InventoryViewModel.js
│       ├── SalesViewModel.js
│       └── SettingsViewModel.js
│
└── shared/              # Cross-cutting concerns
    ├── components/      # Shared UI components
    ├── contexts/        # React contexts
    ├── hooks/          # Shared hooks
    ├── i18n/           # Internationalization
    ├── theme/          # Design system
    ├── utils/          # Utility functions
    └── constants/      # Constants

```

### Dependency Rules

**Strict dependency flow (inner layers never depend on outer layers):**

```
Presentation → Application → Domain
Infrastructure → Domain (implements domain interfaces)
```

**Allowed imports:**
- ✅ Presentation can import from Application, Domain, Shared
- ✅ Application can import from Domain, Shared
- ✅ Infrastructure implements Domain interfaces
- ✅ Domain has NO external dependencies (only shared utilities)
- ❌ Domain CANNOT import from Application, Infrastructure, Presentation
- ❌ Application CANNOT import from Infrastructure, Presentation

## Migration Strategy

### Phase 1: Foundation (Week 1-2)

#### 1.1 Domain Layer Setup

**Priority: CRITICAL**

1. **Create Domain Entities** (2 days)
   - Extract business entities from existing code
   - Define entity properties and methods
   - Implement entity validation rules
   - Create entity factories

2. **Define Repository Interfaces** (1 day)
   - Create interface contracts for all repositories
   - Define method signatures
   - Document expected behaviors
   - Add JSDoc types

3. **Create Value Objects** (2 days)
   - Money, Currency, Dimensions, Weight, Address
   - Implement immutability
   - Add validation logic
   - Create comparison methods

4. **Implement Domain Services** (2 days)
   - Extract pure business logic
   - PricingService, InventoryCalculationService
   - Remove external dependencies
   - Write unit tests

**Deliverables:**
- `/src/domain/entities/` (8+ entity classes)
- `/src/domain/repositories/` (15+ interface definitions)
- `/src/domain/valueObjects/` (5+ value object classes)
- `/src/domain/services/` (3+ domain services)
- Unit tests for all domain logic

#### 1.2 Infrastructure Layer Setup

**Priority: HIGH**

1. **Repository Implementations** (3 days)
   - Refactor existing repositories to implement domain interfaces
   - Move from `/src/data/repositories` to `/src/infrastructure/database/repositories`
   - Rename: BaseRepository → DexieBaseRepository
   - Implement all interface methods
   - Add proper error handling

2. **Database Abstraction** (2 days)
   - Create DatabaseAdapter interface
   - Implement DexieDatabaseAdapter
   - Move schema to infrastructure layer
   - Create migration utilities

3. **External Services** (1 day)
   - Move PDF service to infrastructure
   - Move storage service to infrastructure
   - Create service adapters

**Deliverables:**
- `/src/infrastructure/database/repositories/` (15+ implementations)
- `/src/infrastructure/database/dexie/` (database adapter)
- `/src/infrastructure/external/` (PDF, storage services)
- Integration tests for repositories

### Phase 2: Application Layer (Week 3-4)

#### 2.1 Use Cases Implementation

**Priority: CRITICAL**

1. **Inventory Use Cases** (4 days)
   - CreateSheetUseCase
   - AddBatchUseCase
   - UpdateSheetUseCase
   - DeleteSheetUseCase
   - CreateRemnantUseCase
   - UpdateInventoryUseCase
   - Each use case: single responsibility, testable

2. **Sales Use Cases** (3 days)
   - CreateInvoiceUseCase
   - AddInvoiceItemUseCase
   - ProcessPaymentUseCase
   - CancelInvoiceUseCase
   - GenerateInvoiceNumberUseCase

3. **Customer/Supplier Use Cases** (2 days)
   - CreateCustomerUseCase
   - UpdateCustomerUseCase
   - RecordPaymentUseCase
   - CalculateBalanceUseCase

4. **Settings Use Cases** (2 days)
   - UpdateCompanyProfileUseCase
   - ManageCurrencyUseCase
   - ManageMetalTypesUseCase
   - ManageUsersUseCase

**Structure for each use case:**
```javascript
// application/useCases/inventory/CreateSheetUseCase.js
export class CreateSheetUseCase {
  constructor(sheetRepository, batchRepository, validationService) {
    this.sheetRepository = sheetRepository;
    this.batchRepository = batchRepository;
    this.validationService = validationService;
  }

  async execute(createSheetDTO) {
    // 1. Validate input
    // 2. Create domain entities
    // 3. Apply business rules
    // 4. Persist via repositories
    // 5. Return result DTO
  }
}
```

#### 2.2 DTOs and Application Services

1. **Data Transfer Objects** (2 days)
   - Create DTO for each use case
   - Input DTOs for commands
   - Output DTOs for responses
   - Validation schemas

2. **Application Services** (2 days)
   - ReportGeneratorService
   - PDFExportService
   - NotificationService
   - Coordinate multiple use cases

**Deliverables:**
- `/src/application/useCases/` (30+ use cases)
- `/src/application/dto/` (20+ DTOs)
- `/src/application/services/` (5+ application services)
- Unit tests for all use cases

### Phase 3: Break Down Large Components (Week 5-6)

#### 3.1 Split InventoryTab (2,854 lines → 6-8 components)

**Target structure:**
```
presentation/pages/inventory/
├── InventoryPage.jsx          (200 lines) - Main orchestrator
└── components/
    ├── SheetsList.jsx          (250 lines) - Sheets table
    ├── SheetFilters.jsx        (150 lines) - Filter controls
    ├── CreateSheetDialog.jsx   (200 lines) - Sheet creation
    ├── BatchDialog.jsx         (300 lines) - Batch management
    ├── BatchList.jsx           (200 lines) - Batches display
    ├── RemnantsList.jsx        (250 lines) - Remnants tab
    ├── RemnantFilters.jsx      (150 lines) - Remnant filters
    └── InventoryStats.jsx      (150 lines) - Statistics
```

**Steps:**
1. Create InventoryViewModel (business logic extraction)
2. Create individual components
3. Extract shared logic to hooks
4. Migrate state management
5. Update imports and tests
6. Remove old file

#### 3.2 Split SettingsTab (2,568 lines → 7-9 components)

**Target structure:**
```
presentation/pages/settings/
├── SettingsPage.jsx              (200 lines) - Tab container
└── components/
    ├── CompanyProfileSection.jsx (300 lines) - Company info
    ├── CurrencySettings.jsx      (250 lines) - Currency management
    ├── MetalTypesSettings.jsx    (300 lines) - Metal types & grades
    ├── PaymentMethodsSettings.jsx(200 lines) - Payment methods
    ├── ServiceTypesSettings.jsx  (200 lines) - Service types
    ├── UserManagement.jsx        (400 lines) - User CRUD
    ├── DatabaseSettings.jsx      (250 lines) - Backup/restore
    └── common/
        ├── SettingRow.jsx        (100 lines) - Reusable row
        └── EditableField.jsx     (100 lines) - Inline editing
```

#### 3.3 Split SalesTab (1,618 lines → 5-7 components)

**Target structure:**
```
presentation/pages/sales/
├── SalesPage.jsx                  (200 lines)
└── components/
    ├── SalesList.jsx              (250 lines)
    ├── CreateInvoiceWizard.jsx    (300 lines)
    ├── InvoiceStepOne.jsx         (200 lines)
    ├── InvoiceStepTwo.jsx         (250 lines)
    ├── InvoiceStepThree.jsx       (200 lines)
    ├── InvoiceDetails.jsx         (250 lines)
    └── ItemsSelection.jsx         (200 lines)
```

#### 3.4 Other Large Components

**Priority list:**
1. ReportsTab (1,308 lines) → ReportsPage + 5 components
2. SuppliersTab (1,032 lines) → SuppliersPage + 4 components
3. CustomersTab (881 lines) → CustomersPage + 3 components
4. ExpensesTab (772 lines) → ExpensesPage + 3 components
5. PaymentsTab (722 lines) → PaymentsPage + 3 components

**Deliverables:**
- All components under 300 lines
- Clear separation of concerns
- Reusable subcomponents
- Comprehensive tests

### Phase 4: Presentation Layer Refactoring (Week 7-8)

#### 4.1 Implement MVVM Pattern

**ViewModels for each feature:**
```javascript
// presentation/viewModels/InventoryViewModel.js
export class InventoryViewModel {
  constructor(
    createSheetUseCase,
    updateSheetUseCase,
    deleteSheetUseCase,
    getBatchesUseCase
  ) {
    this.createSheetUseCase = createSheetUseCase;
    // ... inject use cases
  }

  async loadSheets(filters) {
    // Call use cases
    // Transform data for UI
    // Handle errors
    // Return view state
  }

  async createSheet(formData) {
    // Validate
    // Create DTO
    // Call use case
    // Return result
  }
}
```

**Custom hooks for each ViewModel:**
```javascript
// presentation/hooks/useInventoryViewModel.js
export function useInventoryViewModel() {
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const viewModel = useMemo(() => {
    // Instantiate ViewModel with injected dependencies
    return new InventoryViewModel(/* dependencies */);
  }, []);

  // Hook methods
  const loadSheets = useCallback(async (filters) => {
    setLoading(true);
    try {
      const result = await viewModel.loadSheets(filters);
      setSheets(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [viewModel]);

  return { sheets, loading, error, loadSheets, /* other methods */ };
}
```

#### 4.2 Extract Reusable Components

**Identify and create:**
1. **DataTable component** (used 15+ times)
   - Replace all table implementations
   - Built-in pagination, sorting, filtering
   - Customizable columns
   - Action buttons

2. **FormDialog component** (used 20+ times)
   - Unified form dialog
   - Validation integration
   - Loading states
   - Error handling

3. **FilterPanel component** (used 10+ times)
   - Reusable filter UI
   - Dynamic filter fields
   - Reset functionality
   - URL persistence

4. **StatsCard component** (used 8+ times)
   - Dashboard statistics
   - Trend indicators
   - Click actions

#### 4.3 Dependency Injection Setup

**Create DI container:**
```javascript
// presentation/di/container.js
import { Container } from 'simple-di'; // or custom implementation

export const container = new Container();

// Register domain repositories
container.register('ICustomerRepository', DexieCustomerRepository);
container.register('ISheetRepository', DexieSheetRepository);
// ... all repositories

// Register use cases
container.register('CreateSheetUseCase', CreateSheetUseCase, [
  'ISheetRepository',
  'IBatchRepository',
  'ValidationService'
]);
// ... all use cases

// Register view models
container.register('InventoryViewModel', InventoryViewModel, [
  'CreateSheetUseCase',
  'UpdateSheetUseCase',
  // ... dependencies
]);
```

**Use in components:**
```javascript
// presentation/pages/inventory/InventoryPage.jsx
import { useInjection } from '@shared/hooks/useInjection';

export function InventoryPage() {
  const viewModel = useInjection('InventoryViewModel');
  // ... use viewModel
}
```

**Deliverables:**
- ViewModels for all features
- Custom hooks for each ViewModel
- DI container setup
- Reusable component library

### Phase 5: Remove Duplicate Code (Week 9)

#### 5.1 CRUD Patterns

**Create abstract CRUD hooks:**
```javascript
// shared/hooks/useCrud.js
export function useCrud(entityName, repository) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const data = await repository.findAll();
    setItems(data);
    setLoading(false);
  }, [repository]);

  const create = useCallback(async (data) => {
    const item = await repository.create(data);
    setItems(prev => [...prev, item]);
    return item;
  }, [repository]);

  // ... update, delete, etc.

  return { items, loading, loadAll, create, update, delete };
}
```

#### 5.2 Form Validation

**Unify validation logic:**
```javascript
// shared/validation/schemas/
- customerSchema.js
- supplierSchema.js
- sheetSchema.js
- invoiceSchema.js

// Use Yup or Zod for schema validation
import * as yup from 'yup';

export const customerSchema = yup.object().shape({
  name: yup.string().required('Name is required'),
  phone: yup.string().matches(/^\d{10}$/, 'Invalid phone'),
  email: yup.string().email('Invalid email'),
  // ...
});
```

#### 5.3 Error Handling

**Standardize error handling:**
```javascript
// shared/hooks/useErrorHandler.js (already exists, enhance it)
- Consistent error messages
- Error logging
- User notifications
- Recovery strategies
```

**Deliverables:**
- Shared CRUD patterns
- Unified validation
- Consistent error handling
- Reduced code duplication by 40%+

### Phase 6: Testing & Documentation (Week 10)

#### 6.1 Unit Tests

**Coverage targets:**
- Domain layer: 100% (pure logic, easy to test)
- Application layer: 95%+ (use case testing)
- Infrastructure: 80%+ (repository testing with mocks)
- Presentation: 70%+ (component testing with react-testing-library)

**Test structure:**
```
src/
├── domain/
│   ├── entities/
│   │   ├── Customer.js
│   │   └── Customer.test.js
│   ├── services/
│   │   ├── PricingService.js
│   │   └── PricingService.test.js
├── application/
│   └── useCases/
│       ├── CreateSheetUseCase.js
│       └── CreateSheetUseCase.test.js
└── infrastructure/
    └── database/
        └── repositories/
            ├── DexieCustomerRepository.js
            └── DexieCustomerRepository.test.js
```

#### 6.2 Integration Tests

**Test scenarios:**
- End-to-end use case flows
- Database operations
- PDF generation
- Report generation

#### 6.3 Documentation

**Required docs:**
- Architecture decision records (ADRs)
- API documentation for use cases
- Repository interface documentation
- Component storybook
- Migration guide
- Developer onboarding guide

**Deliverables:**
- 80%+ test coverage
- All documentation complete
- CI/CD pipeline with tests
- Code quality gates

## Implementation Guidelines

### Code Quality Standards

#### 1. Component Size Limits
- **Page components**: Max 300 lines
- **Feature components**: Max 250 lines
- **Reusable components**: Max 150 lines
- **Hooks**: Max 100 lines

**Enforcement:**
```json
// .eslintrc.json
{
  "rules": {
    "max-lines": ["error", { "max": 300, "skipBlankLines": true }]
  }
}
```

#### 2. Dependency Rules
```javascript
// Use ESLint plugin: eslint-plugin-boundaries

// domain/ cannot import from application, infrastructure, presentation
// application/ cannot import from infrastructure, presentation
// infrastructure/ can only import from domain
// presentation/ can import from application, domain, shared
```

#### 3. Naming Conventions

**Entities:** PascalCase, singular
```javascript
Customer.js, Invoice.js, Sheet.js
```

**Use Cases:** PascalCase, ends with "UseCase"
```javascript
CreateCustomerUseCase.js, ProcessPaymentUseCase.js
```

**Repositories:** PascalCase, ends with "Repository"
```javascript
DexieCustomerRepository.js, ICustomerRepository.js
```

**ViewModels:** PascalCase, ends with "ViewModel"
```javascript
InventoryViewModel.js, SalesViewModel.js
```

**Hooks:** camelCase, starts with "use"
```javascript
useInventoryViewModel.js, useCrud.js
```

**Components:** PascalCase
```javascript
InventoryPage.jsx, SheetsList.jsx
```

#### 4. File Structure

**Use Case template:**
```javascript
/**
 * Use Case: Create Sheet
 * Responsibility: Handle sheet creation with batch information
 */
import { Sheet } from '@domain/entities/Sheet';
import { Batch } from '@domain/entities/Batch';

export class CreateSheetUseCase {
  constructor(sheetRepository, batchRepository, validationService) {
    this.sheetRepository = sheetRepository;
    this.batchRepository = batchRepository;
    this.validationService = validationService;
  }

  /**
   * Execute the use case
   * @param {CreateSheetDTO} dto - Input data
   * @returns {Promise<SheetDTO>} Created sheet
   */
  async execute(dto) {
    // 1. Validate input
    this.validationService.validate(dto);

    // 2. Create domain entities
    const batch = Batch.create(dto.batchData);
    const sheet = Sheet.create(dto.sheetData, batch);

    // 3. Persist
    const savedBatch = await this.batchRepository.save(batch);
    const savedSheet = await this.sheetRepository.save(sheet);

    // 4. Return DTO
    return SheetDTO.fromEntity(savedSheet);
  }
}
```

**Component template:**
```jsx
/**
 * Component: Inventory Page
 * Responsibility: Main inventory management page
 */
import React from 'react';
import { useInventoryViewModel } from '@presentation/hooks/useInventoryViewModel';
import { SheetsList } from './components/SheetsList';
import { SheetFilters } from './components/SheetFilters';

export function InventoryPage() {
  const {
    sheets,
    loading,
    loadSheets,
    createSheet,
    // ...
  } = useInventoryViewModel();

  // Component logic (max 200 lines)

  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

#### 5. SOLID Principles Application

**Single Responsibility:**
- Each class/function has one reason to change
- Use cases handle one specific business operation
- Components render one specific piece of UI

**Open/Closed:**
- Entities and use cases extensible via inheritance/composition
- Repository interfaces allow multiple implementations
- Components accept props for customization

**Liskov Substitution:**
- All repository implementations must honor interface contracts
- Derived entities must be substitutable for base entities

**Interface Segregation:**
- Small, focused repository interfaces
- No fat interfaces forcing implementations

**Dependency Inversion:**
- Depend on abstractions (interfaces), not concretions
- Use dependency injection throughout

### Migration Execution Order

**Critical Path:**
```
1. Domain entities → 2. Repository interfaces → 3. Use cases →
4. Infrastructure implementations → 5. ViewModels → 6. Components
```

**Parallel tracks:**
- Track A: Inventory feature (most complex)
- Track B: Sales feature
- Track C: Settings feature
- Track D: Reports, Customers, Suppliers
- Track E: Shared components and utilities

**Daily workflow:**
1. Morning: Review previous day's work
2. Focus work: Implement migration task
3. Write tests for new code
4. Update documentation
5. End of day: Commit with clear message

### Risk Mitigation

#### 1. Breaking Changes
- Run existing tests after each change
- Keep old code commented until new code proven
- Feature flags for gradual rollout

#### 2. Database Migration
- No schema changes during refactoring
- Keep existing database layer working
- Add new infrastructure layer alongside

#### 3. Team Coordination
- Pair programming for complex refactorings
- Code review for all changes
- Daily standups to sync progress

#### 4. Rollback Plan
- Git branch per phase
- Ability to revert to previous version
- No direct main branch commits

## Success Metrics

### Code Quality Metrics

**Before:**
- Largest file: 2,854 lines
- Average component size: 800+ lines
- Cyclomatic complexity: 35+ in many functions
- Code duplication: ~30%
- Test coverage: <50%
- Dependency violations: 50+

**After:**
- Largest file: <300 lines
- Average component size: <200 lines
- Cyclomatic complexity: <10 per function
- Code duplication: <10%
- Test coverage: >80%
- Dependency violations: 0

### Maintainability Metrics

**Objectives:**
- New feature development time: -40%
- Bug fix time: -50%
- Onboarding time for new developers: -60%
- Test execution time: <2 minutes
- Build time: <30 seconds

### Architecture Compliance

**Enforcement:**
- ESLint rules for layer boundaries
- Pre-commit hooks for file size checks
- CI/CD pipeline fails on violations
- Automated architecture tests

## Timeline Summary

| Phase | Duration | Deliverables |
|-------|----------|-------------|
| Phase 1: Foundation | 2 weeks | Domain layer, Infrastructure layer |
| Phase 2: Application Layer | 2 weeks | Use cases, DTOs, Application services |
| Phase 3: Component Split | 2 weeks | All components <300 lines |
| Phase 4: Presentation Refactor | 2 weeks | MVVM, DI, Reusable components |
| Phase 5: Duplicate Removal | 1 week | Shared patterns, Reduced duplication |
| Phase 6: Testing & Docs | 1 week | Tests, Documentation |
| **Total** | **10 weeks** | **Clean Architecture Implementation** |

## Next Steps

1. **Immediate Actions:**
   - Review and approve this migration plan
   - Set up git branch: `feature/clean-architecture-migration`
   - Create project board with all tasks
   - Assign team members to tracks

2. **Week 1 Kickoff:**
   - Team meeting to review plan
   - Setup development environment
   - Create initial domain entities
   - Begin repository interface definitions

3. **Continuous:**
   - Daily standups
   - Weekly progress reviews
   - Update documentation
   - Run tests before each commit

## Conclusion

This migration plan provides a systematic approach to transform the codebase into a maintainable, testable, and scalable Clean Architecture. The 10-week timeline is aggressive but achievable with dedicated focus and proper execution.

Key success factors:
- Strict adherence to dependency rules
- Incremental migration with working software at each step
- Comprehensive testing at every layer
- Clear communication and coordination

The result will be a codebase that is:
- **Maintainable**: Clear structure, small components, well-tested
- **Testable**: Pure business logic, dependency injection, isolated layers
- **Scalable**: New features follow established patterns
- **Professional**: Follows industry best practices and SOLID principles
