# Layer Dependencies & Architecture Rules

## Clean Architecture Principles

### The Dependency Rule

**Core Principle:** Source code dependencies must point only inward, toward higher-level policies.

```
┌─────────────────────────────────────────────────┐
│                                                 │
│  ┌──────────────────────────────────────┐     │
│  │                                      │     │
│  │  ┌────────────────────────────┐     │     │
│  │  │                            │     │     │
│  │  │  ┌──────────────────┐     │     │     │
│  │  │  │                  │     │     │     │
│  │  │  │     DOMAIN       │     │     │     │
│  │  │  │  (Entities,      │     │     │     │
│  │  │  │   Interfaces)    │     │     │     │
│  │  │  │                  │     │     │     │
│  │  │  └──────────────────┘     │     │     │
│  │  │                            │     │     │
│  │  │    APPLICATION             │     │     │
│  │  │    (Use Cases)             │     │     │
│  │  │                            │     │     │
│  │  └────────────────────────────┘     │     │
│  │                                      │     │
│  │  INFRASTRUCTURE                      │     │
│  │  (Database, External Services)       │     │
│  │                                      │     │
│  └──────────────────────────────────────┘     │
│                                                 │
│  PRESENTATION (UI, Controllers)                 │
│                                                 │
└─────────────────────────────────────────────────┘

Dependencies flow: Outward layers → Inward layers
```

## Layer Definitions & Responsibilities

### 1. Domain Layer (Core/Innermost)

**Location:** `src/domain/`

**Purpose:** Contains business logic and rules. This is the heart of the application - pure business concepts with zero external dependencies.

**Responsibilities:**
- Define business entities
- Define repository interfaces (contracts)
- Implement domain services (pure business logic)
- Define value objects
- Business rules and validations

**Dependencies:**
- ✅ Can import: Only from itself and shared utilities (pure functions)
- ❌ Cannot import: Application, Infrastructure, Presentation, external libraries

**Allowed imports:**
```javascript
// ✅ ALLOWED
import { validateEmail } from '@shared/utils/validators'; // Pure utility
import { Money } from '@domain/valueObjects/Money';       // Same layer
import { ICustomerRepository } from '@domain/repositories'; // Interface in same layer

// ❌ FORBIDDEN
import { CreateCustomerUseCase } from '@application/useCases'; // Higher layer
import { DexieCustomerRepository } from '@infrastructure';    // Outer layer
import { CustomerForm } from '@presentation/components';      // Outer layer
import db from '@data/db';                                    // Infrastructure
import axios from 'axios';                                    // External service
```

**Example structure:**
```
domain/
├── entities/
│   ├── Customer.js              # Business entity with rules
│   ├── Invoice.js
│   └── Sheet.js
├── repositories/                # INTERFACES only
│   ├── ICustomerRepository.js   # Contract
│   ├── IInvoiceRepository.js
│   └── ISheetRepository.js
├── valueObjects/
│   ├── Money.js                 # Immutable value object
│   ├── Currency.js
│   └── Dimensions.js
└── services/
    ├── PricingService.js        # Pure business logic
    └── InventoryCalculationService.js
```

**Interface example:**
```javascript
// domain/repositories/ICustomerRepository.js
/**
 * Customer Repository Interface
 * Any infrastructure implementation must follow this contract
 */
export class ICustomerRepository {
  /**
   * Find customer by ID
   * @param {number} id
   * @returns {Promise<Customer>}
   * @throws {NotFoundError} if customer doesn't exist
   */
  async findById(id) {
    throw new Error('Method not implemented');
  }

  /**
   * Save customer
   * @param {Customer} customer - Domain entity
   * @returns {Promise<Customer>} Saved customer with ID
   */
  async save(customer) {
    throw new Error('Method not implemented');
  }

  // ... other methods
}
```

**Entity example:**
```javascript
// domain/entities/Customer.js
import { ValidationError } from '@domain/errors';

export class Customer {
  constructor(id, name, phone, email, balance) {
    this.id = id;
    this.name = name;
    this.phone = phone;
    this.email = email;
    this.balance = balance;
  }

  /**
   * Factory method to create new customer
   */
  static create(name, phone, email) {
    // Business validation
    if (!name || name.length < 3) {
      throw new ValidationError('Customer name must be at least 3 characters');
    }

    return new Customer(null, name, phone, email, 0);
  }

  /**
   * Business rule: Add payment to customer account
   */
  addPayment(amount) {
    if (amount <= 0) {
      throw new ValidationError('Payment amount must be positive');
    }

    this.balance += amount;
  }

  /**
   * Business rule: Check if customer has outstanding balance
   */
  hasOutstandingBalance() {
    return this.balance < 0;
  }
}
```

---

### 2. Application Layer

**Location:** `src/application/`

**Purpose:** Contains application-specific business rules and use cases. Orchestrates the flow of data between domain and outer layers.

**Responsibilities:**
- Implement use cases (application business logic)
- Define DTOs (Data Transfer Objects)
- Coordinate domain entities and repositories
- Handle application workflows
- Transaction management

**Dependencies:**
- ✅ Can import: Domain layer, shared utilities
- ❌ Cannot import: Infrastructure, Presentation, external libraries (except if needed for DTOs)

**Allowed imports:**
```javascript
// ✅ ALLOWED
import { Customer } from '@domain/entities/Customer';
import { ICustomerRepository } from '@domain/repositories/ICustomerRepository';
import { ValidationError } from '@domain/errors';
import { logger } from '@shared/utils/logger';

// ❌ FORBIDDEN
import { DexieCustomerRepository } from '@infrastructure/database/repositories';
import { CustomerForm } from '@presentation/pages/customers';
import db from '@data/db';
```

**Example structure:**
```
application/
├── useCases/
│   ├── customers/
│   │   ├── CreateCustomerUseCase.js
│   │   ├── UpdateCustomerUseCase.js
│   │   └── DeleteCustomerUseCase.js
│   ├── inventory/
│   │   ├── CreateSheetUseCase.js
│   │   ├── AddBatchUseCase.js
│   │   └── UpdateInventoryUseCase.js
│   └── sales/
│       ├── CreateInvoiceUseCase.js
│       └── ProcessPaymentUseCase.js
├── dto/
│   ├── CreateCustomerDTO.js
│   ├── CustomerResponseDTO.js
│   └── InvoiceDTO.js
└── services/
    ├── ReportGeneratorService.js
    └── NotificationService.js
```

**Use Case example:**
```javascript
// application/useCases/customers/CreateCustomerUseCase.js
import { Customer } from '@domain/entities/Customer';
import { CreateCustomerDTO } from '@application/dto/CreateCustomerDTO';

export class CreateCustomerUseCase {
  constructor(customerRepository, validationService, logger) {
    // Dependencies injected via constructor (DI)
    // Note: We depend on INTERFACE, not concrete implementation
    this.customerRepository = customerRepository; // ICustomerRepository
    this.validationService = validationService;
    this.logger = logger;
  }

  /**
   * Execute the use case
   * @param {CreateCustomerDTO} dto
   * @returns {Promise<Customer>}
   */
  async execute(dto) {
    this.logger.info('Creating customer', { name: dto.name });

    // 1. Additional application-level validation
    await this.validationService.validateUniqueEmail(dto.email);

    // 2. Create domain entity (business rules applied here)
    const customer = Customer.create(dto.name, dto.phone, dto.email);

    // 3. Persist via repository interface
    const savedCustomer = await this.customerRepository.save(customer);

    this.logger.info('Customer created', { id: savedCustomer.id });

    // 4. Return domain entity (or DTO)
    return savedCustomer;
  }
}
```

**DTO example:**
```javascript
// application/dto/CreateCustomerDTO.js
export class CreateCustomerDTO {
  constructor(name, phone, email, address) {
    this.name = name;
    this.phone = phone;
    this.email = email;
    this.address = address;
  }

  static fromRequest(requestData) {
    return new CreateCustomerDTO(
      requestData.name,
      requestData.phone,
      requestData.email,
      requestData.address
    );
  }

  validate() {
    const errors = {};

    if (!this.name) errors.name = 'Name is required';
    if (!this.phone) errors.phone = 'Phone is required';

    return Object.keys(errors).length > 0 ? errors : null;
  }
}
```

---

### 3. Infrastructure Layer

**Location:** `src/infrastructure/`

**Purpose:** Implements interfaces defined by inner layers. Contains all external frameworks, databases, APIs.

**Responsibilities:**
- Implement repository interfaces (concrete implementations)
- Database access (Dexie, IndexedDB)
- External API calls
- File system access
- Third-party library integrations
- Logging implementations
- Caching implementations

**Dependencies:**
- ✅ Can import: Domain (interfaces), shared utilities, external libraries
- ✅ Implements: Domain repository interfaces
- ❌ Cannot import: Application use cases, Presentation components

**Allowed imports:**
```javascript
// ✅ ALLOWED
import { ICustomerRepository } from '@domain/repositories/ICustomerRepository';
import { Customer } from '@domain/entities/Customer';
import Dexie from 'dexie';
import axios from 'axios';
import { logger } from '@shared/utils/logger';

// ❌ FORBIDDEN
import { CreateCustomerUseCase } from '@application/useCases';
import { CustomerForm } from '@presentation/pages/customers';
```

**Example structure:**
```
infrastructure/
├── database/
│   ├── dexie/
│   │   ├── DexieDatabase.js        # DB configuration
│   │   ├── migrations/
│   │   └── schema.js
│   └── repositories/               # Concrete implementations
│       ├── DexieCustomerRepository.js
│       ├── DexieInvoiceRepository.js
│       └── DexieSheetRepository.js
├── external/
│   ├── pdf/
│   │   ├── JsPDFAdapter.js
│   │   └── templates/
│   ├── storage/
│   │   └── IndexedDBStorageAdapter.js
│   └── api/
│       └── ExchangeRateAPI.js
└── logging/
    └── ConsoleLoggerAdapter.js
```

**Repository implementation example:**
```javascript
// infrastructure/database/repositories/DexieCustomerRepository.js
import { ICustomerRepository } from '@domain/repositories/ICustomerRepository';
import { Customer } from '@domain/entities/Customer';
import { db } from '../dexie/DexieDatabase';
import { NotFoundError } from '@domain/errors';

/**
 * Dexie implementation of Customer Repository
 * Implements the domain interface
 */
export class DexieCustomerRepository extends ICustomerRepository {
  constructor(database) {
    super();
    this.db = database;
  }

  async findById(id) {
    const record = await this.db.customers.get(id);

    if (!record) {
      throw new NotFoundError(`Customer with id ${id} not found`);
    }

    // Map database record to domain entity
    return this.toDomainEntity(record);
  }

  async save(customer) {
    // Map domain entity to database record
    const record = this.toDatabase(customer);

    if (customer.id) {
      // Update existing
      await this.db.customers.update(customer.id, record);
      return this.findById(customer.id);
    } else {
      // Create new
      const id = await this.db.customers.add(record);
      return this.findById(id);
    }
  }

  async findAll() {
    const records = await this.db.customers.toArray();
    return records.map(r => this.toDomainEntity(r));
  }

  // Mapping methods (Infrastructure concern)
  toDomainEntity(record) {
    return new Customer(
      record.id,
      record.name,
      record.phone,
      record.email,
      record.balance
    );
  }

  toDatabase(customer) {
    return {
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      balance: customer.balance,
      updated_at: new Date().toISOString()
    };
  }
}
```

---

### 4. Presentation Layer (UI)

**Location:** `src/presentation/`

**Purpose:** User interface components, view logic, user interactions.

**Responsibilities:**
- Display data to users
- Capture user input
- Route user actions to appropriate use cases
- Handle UI state
- Formatting for display

**Dependencies:**
- ✅ Can import: Application (use cases), Domain (entities, for types), Infrastructure (via DI), shared components
- ❌ Should avoid: Direct infrastructure imports (use DI instead)

**Allowed imports:**
```javascript
// ✅ ALLOWED
import { useCreateCustomer } from '@presentation/hooks/useCustomers';
import { CreateCustomerDTO } from '@application/dto/CreateCustomerDTO';
import { Button } from '@shared/components/Button';
import { useInjection } from '@shared/hooks/useInjection';

// ✅ ACCEPTABLE (via dependency injection)
const createCustomerUseCase = useInjection('CreateCustomerUseCase');

// ❌ FORBIDDEN (direct infrastructure import)
import { DexieCustomerRepository } from '@infrastructure/database/repositories';
import db from '@data/db';
```

**Example structure:**
```
presentation/
├── pages/
│   ├── customers/
│   │   ├── CustomersPage.jsx
│   │   └── components/
│   │       ├── CustomersList.jsx
│   │       ├── CustomerForm.jsx
│   │       └── CustomerDetails.jsx
│   ├── inventory/
│   └── sales/
├── layouts/
│   ├── MainLayout.jsx
│   └── AuthLayout.jsx
├── hooks/                         # Presentation hooks
│   ├── useCustomerViewModel.js
│   ├── useInventoryViewModel.js
│   └── useSalesViewModel.js
├── viewModels/
│   ├── CustomerViewModel.js
│   ├── InventoryViewModel.js
│   └── SalesViewModel.js
└── di/
    └── container.js               # Dependency injection setup
```

**ViewModel example:**
```javascript
// presentation/viewModels/CustomerViewModel.js
import { CreateCustomerDTO } from '@application/dto/CreateCustomerDTO';

export class CustomerViewModel {
  constructor(createCustomerUseCase, updateCustomerUseCase, deleteCustomerUseCase) {
    // Use cases injected via DI
    this.createCustomerUseCase = createCustomerUseCase;
    this.updateCustomerUseCase = updateCustomerUseCase;
    this.deleteCustomerUseCase = deleteCustomerUseCase;
  }

  async createCustomer(formData) {
    // Convert form data to DTO
    const dto = CreateCustomerDTO.fromRequest(formData);

    // Validate
    const errors = dto.validate();
    if (errors) {
      return { success: false, errors };
    }

    try {
      // Execute use case
      const customer = await this.createCustomerUseCase.execute(dto);

      return { success: true, data: customer };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Format customer for display (presentation concern)
  formatCustomerForDisplay(customer) {
    return {
      id: customer.id,
      name: customer.name,
      phone: this.formatPhone(customer.phone),
      email: customer.email,
      balanceDisplay: this.formatBalance(customer.balance),
      statusColor: customer.hasOutstandingBalance() ? 'red' : 'green'
    };
  }

  formatPhone(phone) {
    // Presentation-specific formatting
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
  }

  formatBalance(balance) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(balance);
  }
}
```

**Component using ViewModel:**
```jsx
// presentation/pages/customers/CustomersPage.jsx
import React from 'react';
import { useCustomerViewModel } from '@presentation/hooks/useCustomerViewModel';
import { CustomersList } from './components/CustomersList';
import { CustomerForm } from './components/CustomerForm';

export function CustomersPage() {
  const {
    customers,
    loading,
    createCustomer,
    updateCustomer,
    deleteCustomer
  } = useCustomerViewModel();

  const handleSubmit = async (formData) => {
    const result = await createCustomer(formData);

    if (result.success) {
      showSuccess('Customer created successfully');
    } else {
      showError(result.error);
    }
  };

  return (
    <div>
      <h1>Customers</h1>
      <CustomerForm onSubmit={handleSubmit} />
      <CustomersList
        customers={customers}
        loading={loading}
        onUpdate={updateCustomer}
        onDelete={deleteCustomer}
      />
    </div>
  );
}
```

**Hook for ViewModel:**
```javascript
// presentation/hooks/useCustomerViewModel.js
import { useState, useEffect, useMemo } from 'react';
import { useInjection } from '@shared/hooks/useInjection';
import { CustomerViewModel } from '@presentation/viewModels/CustomerViewModel';

export function useCustomerViewModel() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get use cases from DI container
  const createCustomerUseCase = useInjection('CreateCustomerUseCase');
  const updateCustomerUseCase = useInjection('UpdateCustomerUseCase');
  const deleteCustomerUseCase = useInjection('DeleteCustomerUseCase');
  const getCustomersUseCase = useInjection('GetCustomersUseCase');

  // Create ViewModel instance
  const viewModel = useMemo(() => {
    return new CustomerViewModel(
      createCustomerUseCase,
      updateCustomerUseCase,
      deleteCustomerUseCase
    );
  }, [createCustomerUseCase, updateCustomerUseCase, deleteCustomerUseCase]);

  // Load customers on mount
  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const result = await getCustomersUseCase.execute();
      // Format for display
      const formatted = result.map(c => viewModel.formatCustomerForDisplay(c));
      setCustomers(formatted);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createCustomer = async (formData) => {
    const result = await viewModel.createCustomer(formData);
    if (result.success) {
      await loadCustomers(); // Refresh list
    }
    return result;
  };

  return {
    customers,
    loading,
    error,
    createCustomer,
    updateCustomer: async (id, data) => {/* ... */},
    deleteCustomer: async (id) => {/* ... */}
  };
}
```

---

### 5. Shared Layer

**Location:** `src/shared/`

**Purpose:** Code shared across all layers. Must have NO dependencies on other application layers.

**Responsibilities:**
- Reusable UI components
- Utility functions (pure functions only)
- Constants
- Type definitions
- Shared hooks
- Theme and styling

**Dependencies:**
- ✅ Can import: Only from itself, external libraries
- ❌ Cannot import: Domain, Application, Infrastructure, Presentation

**Example structure:**
```
shared/
├── components/          # Reusable UI components
│   ├── Button.jsx
│   ├── DataTable.jsx
│   ├── FormDialog.jsx
│   └── FilterPanel.jsx
├── hooks/              # Shared hooks
│   ├── useDebounce.js
│   ├── usePagination.js
│   └── useInjection.js
├── utils/              # Pure utility functions
│   ├── formatters.js
│   ├── validators.js
│   └── dateHelpers.js
├── constants/
│   └── transactionTypes.js
├── theme/
│   └── designSystem.js
└── i18n/
    └── translations.js
```

---

## Dependency Injection Setup

### Container Configuration

```javascript
// presentation/di/container.js
import { Container } from 'simple-di';

// Infrastructure
import { DexieCustomerRepository } from '@infrastructure/database/repositories/DexieCustomerRepository';
import { DexieInvoiceRepository } from '@infrastructure/database/repositories/DexieInvoiceRepository';
import { JsPDFAdapter } from '@infrastructure/external/pdf/JsPDFAdapter';
import { db } from '@infrastructure/database/dexie/DexieDatabase';

// Application
import { CreateCustomerUseCase } from '@application/useCases/customers/CreateCustomerUseCase';
import { UpdateCustomerUseCase } from '@application/useCases/customers/UpdateCustomerUseCase';
import { GetCustomersUseCase } from '@application/useCases/customers/GetCustomersUseCase';

// Domain services
import { ValidationService } from '@domain/services/ValidationService';

export const container = new Container();

// Register infrastructure (singletons)
container.registerSingleton('Database', () => db);
container.registerSingleton('PDFService', () => new JsPDFAdapter());

// Register repositories (implement interfaces)
container.register('ICustomerRepository', () =>
  new DexieCustomerRepository(container.resolve('Database'))
);

container.register('IInvoiceRepository', () =>
  new DexieInvoiceRepository(container.resolve('Database'))
);

// Register domain services
container.registerSingleton('ValidationService', () => new ValidationService());

// Register use cases (with dependencies)
container.register('CreateCustomerUseCase', () =>
  new CreateCustomerUseCase(
    container.resolve('ICustomerRepository'),
    container.resolve('ValidationService'),
    logger
  )
);

container.register('UpdateCustomerUseCase', () =>
  new UpdateCustomerUseCase(
    container.resolve('ICustomerRepository'),
    logger
  )
);

container.register('GetCustomersUseCase', () =>
  new GetCustomersUseCase(
    container.resolve('ICustomerRepository'),
    logger
  )
);

// ... register all use cases

export default container;
```

### Using DI in React

```javascript
// shared/hooks/useInjection.js
import { useContext } from 'react';
import { DIContext } from '@shared/contexts/DIContext';

export function useInjection(serviceName) {
  const container = useContext(DIContext);

  if (!container) {
    throw new Error('useInjection must be used within DIProvider');
  }

  return container.resolve(serviceName);
}
```

```jsx
// App.jsx
import { DIContext } from '@shared/contexts/DIContext';
import container from '@presentation/di/container';

function App() {
  return (
    <DIContext.Provider value={container}>
      <Router>
        {/* app routes */}
      </Router>
    </DIContext.Provider>
  );
}
```

---

## Enforcement Rules

### ESLint Configuration

```json
{
  "plugins": ["boundaries"],
  "settings": {
    "boundaries/elements": [
      {
        "type": "domain",
        "pattern": "src/domain/**/*"
      },
      {
        "type": "application",
        "pattern": "src/application/**/*"
      },
      {
        "type": "infrastructure",
        "pattern": "src/infrastructure/**/*"
      },
      {
        "type": "presentation",
        "pattern": "src/presentation/**/*"
      },
      {
        "type": "shared",
        "pattern": "src/shared/**/*"
      }
    ],
    "boundaries/rules": [
      {
        "from": "domain",
        "disallow": ["application", "infrastructure", "presentation"]
      },
      {
        "from": "application",
        "disallow": ["infrastructure", "presentation"]
      },
      {
        "from": "infrastructure",
        "disallow": ["application", "presentation"]
      },
      {
        "from": "shared",
        "disallow": ["domain", "application", "infrastructure", "presentation"]
      }
    ]
  },
  "rules": {
    "boundaries/element-types": "error",
    "max-lines": ["error", { "max": 300, "skipBlankLines": true }]
  }
}
```

### Architecture Tests

```javascript
// tests/architecture/layerDependencies.test.js
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Architecture Layer Dependencies', () => {
  it('domain layer should not import from application layer', () => {
    const domainFiles = getDomainFiles();

    domainFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/@application\//);
    });
  });

  it('domain layer should not import from infrastructure layer', () => {
    const domainFiles = getDomainFiles();

    domainFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/@infrastructure\//);
    });
  });

  it('application layer should not import from presentation layer', () => {
    const appFiles = getApplicationFiles();

    appFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/@presentation\//);
    });
  });

  // ... more tests
});
```

---

## Common Violations & Solutions

### Violation 1: UI Component Directly Accessing Repository

**Problem:**
```javascript
// presentation/pages/customers/CustomersPage.jsx
import customersRepo from '@data/repositories/CustomersRepository';

function CustomersPage() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    customersRepo.findAll().then(setCustomers);
  }, []);
}
```

**Solution:**
```javascript
// Use ViewModel with injected use case
import { useCustomerViewModel } from '@presentation/hooks/useCustomerViewModel';

function CustomersPage() {
  const { customers, loading } = useCustomerViewModel();

  // ViewModel internally uses GetCustomersUseCase
  // which depends on ICustomerRepository interface
}
```

### Violation 2: Use Case Directly Importing Repository Implementation

**Problem:**
```javascript
// application/useCases/CreateCustomerUseCase.js
import { DexieCustomerRepository } from '@infrastructure/database/repositories';

export class CreateCustomerUseCase {
  constructor() {
    this.repo = new DexieCustomerRepository(); // Direct coupling!
  }
}
```

**Solution:**
```javascript
// Depend on interface, inject via constructor
import { ICustomerRepository } from '@domain/repositories/ICustomerRepository';

export class CreateCustomerUseCase {
  constructor(customerRepository) { // Injected
    this.customerRepository = customerRepository; // Interface
  }

  async execute(dto) {
    // Use interface methods
    await this.customerRepository.save(customer);
  }
}
```

### Violation 3: Domain Entity Importing Infrastructure

**Problem:**
```javascript
// domain/entities/Customer.js
import db from '@data/db';

export class Customer {
  async save() {
    await db.customers.add(this); // Domain shouldn't know about DB!
  }
}
```

**Solution:**
```javascript
// Domain entity is pure, no persistence logic
export class Customer {
  constructor(id, name, email) {
    this.id = id;
    this.name = name;
    this.email = email;
  }

  // Only business logic methods
  updateEmail(newEmail) {
    if (!this.isValidEmail(newEmail)) {
      throw new Error('Invalid email');
    }
    this.email = newEmail;
  }

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

// Persistence handled by repository (infrastructure)
// customerRepository.save(customer);
```

---

## Checklist for New Code

Before committing, verify:

- [ ] Domain layer has no imports from application/infrastructure/presentation
- [ ] Application layer has no imports from infrastructure/presentation
- [ ] Infrastructure implements domain interfaces
- [ ] Presentation uses dependency injection (no direct infrastructure imports)
- [ ] Shared layer has no imports from application layers
- [ ] All files are under 300 lines
- [ ] Use cases have single responsibility
- [ ] Repository interfaces are defined in domain
- [ ] Repository implementations are in infrastructure
- [ ] Tests are written for new code

---

## Summary

**Key Principles:**
1. Dependencies always point inward
2. Domain is pure - no external dependencies
3. Application orchestrates domain logic
4. Infrastructure implements domain interfaces
5. Presentation uses dependency injection
6. Shared code has no layer dependencies

**Benefits:**
- **Testability**: Mock dependencies easily
- **Maintainability**: Clear structure, easy to find code
- **Flexibility**: Swap implementations without changing business logic
- **Scalability**: Add features without breaking existing code
- **Team productivity**: Clear rules, less confusion

**Enforcement:**
- ESLint rules catch violations at development time
- Architecture tests catch violations in CI/CD
- Code review checklist ensures compliance
- Pre-commit hooks prevent bad commits
