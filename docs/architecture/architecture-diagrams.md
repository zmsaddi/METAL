# Architecture Diagrams

## Overview

This document contains visual representations of the Clean Architecture implementation for the Metal Sheets Management System using Mermaid diagrams.

---

## 1. Clean Architecture Layers

### Layer Dependencies

```mermaid
graph TB
    subgraph "Presentation Layer"
        UI[UI Components]
        VM[ViewModels]
        Hooks[React Hooks]
    end

    subgraph "Application Layer"
        UC[Use Cases]
        DTO[DTOs]
        AppSvc[Application Services]
    end

    subgraph "Domain Layer"
        Entities[Entities]
        VO[Value Objects]
        Repos[Repository Interfaces]
        DomSvc[Domain Services]
    end

    subgraph "Infrastructure Layer"
        DB[Database Repositories]
        API[External APIs]
        PDF[PDF Service]
        Storage[Storage Service]
    end

    UI --> VM
    VM --> UC
    Hooks --> UC
    UC --> DTO
    UC --> DomSvc
    UC --> Repos
    AppSvc --> UC
    DB -.implements.-> Repos
    DB --> Entities
    UC --> Entities
    UC --> VO
    DomSvc --> Entities
    DomSvc --> VO

    style Entities fill:#90EE90
    style VO fill:#90EE90
    style Repos fill:#90EE90
    style DomSvc fill:#90EE90
    style UC fill:#87CEEB
    style DTO fill:#87CEEB
    style AppSvc fill:#87CEEB
    style DB fill:#FFB6C1
    style API fill:#FFB6C1
    style PDF fill:#FFB6C1
    style UI fill:#FFD700
    style VM fill:#FFD700
```

---

## 2. Dependency Flow

### Current Architecture (Before)

```mermaid
graph LR
    Component[React Component]
    Service[services/database]
    Repo[data/repositories]
    DB[(Dexie DB)]

    Component -->|direct import| Service
    Component -->|direct import| Repo
    Service --> Repo
    Repo --> DB

    style Component fill:#ff6b6b
    style Service fill:#ff6b6b
    style Repo fill:#ff6b6b

    Note[Violations: UI directly imports infrastructure]
    style Note fill:#ffeb3b
```

### Target Architecture (After)

```mermaid
graph LR
    Component[React Component]
    VM[ViewModel]
    UC[Use Case]
    IRepo[IRepository Interface]
    Repo[Repository Implementation]
    DB[(Dexie DB)]
    DI[DI Container]

    Component -->|uses| VM
    VM -->|inject via DI| UC
    UC -->|depends on| IRepo
    Repo -.implements.-> IRepo
    Repo --> DB
    DI -->|provides| UC
    DI -->|provides| Repo

    style Component fill:#4caf50
    style VM fill:#4caf50
    style UC fill:#2196f3
    style IRepo fill:#9c27b0
    style Repo fill:#ff9800
    style DI fill:#607d8b
```

---

## 3. Feature Architecture: Inventory Management

### Component Structure

```mermaid
graph TB
    subgraph "Presentation Layer"
        InventoryPage[InventoryPage.jsx<br/>200 lines]
        SheetsList[SheetsList.jsx<br/>250 lines]
        BatchDialog[BatchDialog.jsx<br/>300 lines]
        SheetFilters[SheetFilters.jsx<br/>150 lines]
        CreateSheet[CreateSheetDialog.jsx<br/>200 lines]
        InventoryStats[InventoryStats.jsx<br/>100 lines]

        InventoryPage --> SheetsList
        InventoryPage --> SheetFilters
        InventoryPage --> CreateSheet
        InventoryPage --> InventoryStats
        SheetsList --> BatchDialog
    end

    subgraph "ViewModel Layer"
        InventoryVM[InventoryViewModel<br/>200 lines]
        Hook[useInventoryViewModel<br/>150 lines]

        InventoryPage --> Hook
        Hook --> InventoryVM
    end

    subgraph "Application Layer"
        CreateSheetUC[CreateSheetUseCase]
        UpdateSheetUC[UpdateSheetUseCase]
        AddBatchUC[AddBatchUseCase]
        GetStatsUC[GetInventoryStatsUseCase]

        InventoryVM --> CreateSheetUC
        InventoryVM --> UpdateSheetUC
        InventoryVM --> AddBatchUC
        InventoryVM --> GetStatsUC
    end

    subgraph "Domain Layer"
        Sheet[Sheet Entity]
        Batch[Batch Entity]
        ISheetRepo[ISheetRepository]
        IBatchRepo[IBatchRepository]

        CreateSheetUC --> Sheet
        CreateSheetUC --> ISheetRepo
        AddBatchUC --> Batch
        AddBatchUC --> IBatchRepo
    end

    subgraph "Infrastructure Layer"
        SheetRepo[DexieSheetRepository]
        BatchRepo[DexieBatchRepository]
        DB[(Dexie DB)]

        SheetRepo -.implements.-> ISheetRepo
        BatchRepo -.implements.-> IBatchRepo
        SheetRepo --> DB
        BatchRepo --> DB
    end
```

---

## 4. Use Case Flow: Create Invoice

```mermaid
sequenceDiagram
    participant UI as CreateInvoiceWizard
    participant VM as SalesViewModel
    participant UC as CreateInvoiceUseCase
    participant InvRepo as IInvoiceRepository
    participant SheetRepo as ISheetRepository
    participant DB as Database

    UI->>VM: createInvoice(formData)
    activate VM

    VM->>VM: Validate form data
    VM->>VM: Create DTO

    VM->>UC: execute(dto)
    activate UC

    UC->>UC: Validate business rules
    UC->>UC: Create Invoice entity
    UC->>UC: Add items to invoice

    UC->>SheetRepo: findById(sheetId)
    activate SheetRepo
    SheetRepo->>DB: SELECT * FROM sheets WHERE id=?
    DB-->>SheetRepo: sheet data
    SheetRepo-->>UC: Sheet entity
    deactivate SheetRepo

    UC->>UC: Update sheet status to 'sold'

    UC->>SheetRepo: update(sheet)
    activate SheetRepo
    SheetRepo->>DB: UPDATE sheets SET status='sold'
    DB-->>SheetRepo: success
    SheetRepo-->>UC: Updated sheet
    deactivate SheetRepo

    UC->>InvRepo: save(invoice)
    activate InvRepo
    InvRepo->>DB: INSERT INTO invoices
    InvRepo->>DB: INSERT INTO invoice_items
    DB-->>InvRepo: invoice with ID
    InvRepo-->>UC: Saved invoice
    deactivate InvRepo

    UC-->>VM: Invoice entity
    deactivate UC

    VM->>VM: Convert to DTO
    VM-->>UI: Success result with invoice data
    deactivate VM

    UI->>UI: Show success message
    UI->>UI: Navigate to invoice list
```

---

## 5. Dependency Injection Container

```mermaid
graph TB
    subgraph "DI Container"
        Container[Container Registry]
    end

    subgraph "Infrastructure Registrations"
        DB[Database Instance]
        PDFSvc[PDF Service]
        Storage[Storage Service]
        Logger[Logger Service]
    end

    subgraph "Repository Registrations"
        CustomerRepo[CustomerRepository]
        SheetRepo[SheetRepository]
        InvoiceRepo[InvoiceRepository]
    end

    subgraph "Use Case Registrations"
        CreateCustomerUC[CreateCustomerUseCase]
        CreateSheetUC[CreateSheetUseCase]
        CreateInvoiceUC[CreateInvoiceUseCase]
    end

    subgraph "ViewModel Registrations"
        CustomerVM[CustomerViewModel]
        InventoryVM[InventoryViewModel]
        SalesVM[SalesViewModel]
    end

    Container --> DB
    Container --> PDFSvc
    Container --> Storage
    Container --> Logger

    Container --> CustomerRepo
    Container --> SheetRepo
    Container --> InvoiceRepo

    CustomerRepo -.depends on.-> DB
    SheetRepo -.depends on.-> DB
    InvoiceRepo -.depends on.-> DB

    Container --> CreateCustomerUC
    Container --> CreateSheetUC
    Container --> CreateInvoiceUC

    CreateCustomerUC -.depends on.-> CustomerRepo
    CreateSheetUC -.depends on.-> SheetRepo
    CreateInvoiceUC -.depends on.-> InvoiceRepo

    Container --> CustomerVM
    Container --> InventoryVM
    Container --> SalesVM

    CustomerVM -.depends on.-> CreateCustomerUC
    InventoryVM -.depends on.-> CreateSheetUC
    SalesVM -.depends on.-> CreateInvoiceUC

    Component[React Component] -->|useInjection| Container
    Component -->|resolves| CustomerVM
```

---

## 6. Repository Pattern Implementation

```mermaid
classDiagram
    class ICustomerRepository {
        <<interface>>
        +findById(id) Promise~Customer~
        +findAll() Promise~Customer[]~
        +save(customer) Promise~Customer~
        +delete(id) Promise~boolean~
        +search(criteria) Promise~Customer[]~
    }

    class DexieCustomerRepository {
        -db: DexieDatabase
        +constructor(db)
        +findById(id) Promise~Customer~
        +findAll() Promise~Customer[]~
        +save(customer) Promise~Customer~
        +delete(id) Promise~boolean~
        +search(criteria) Promise~Customer[]~
        -toDomainEntity(record) Customer
        -toDatabase(customer) Object
    }

    class Customer {
        +id: number
        +name: string
        +phone: string
        +email: string
        +balance: number
        +create(name, phone, email) Customer
        +addPayment(amount) void
        +hasOutstandingBalance() boolean
    }

    class CreateCustomerUseCase {
        -customerRepository: ICustomerRepository
        -validationService: ValidationService
        +constructor(repo, validator)
        +execute(dto) Promise~Customer~
    }

    DexieCustomerRepository ..|> ICustomerRepository : implements
    CreateCustomerUseCase --> ICustomerRepository : depends on
    DexieCustomerRepository --> Customer : maps to/from
    CreateCustomerUseCase --> Customer : creates
```

---

## 7. MVVM Pattern for React

```mermaid
graph TB
    subgraph "View"
        Component[React Component]
        JSX[JSX Template]
        Component --> JSX
    end

    subgraph "ViewModel"
        VM[ViewModel Class]
        Hook[Custom Hook]
        State[React State]

        Hook --> VM
        Hook --> State
        Component --> Hook
    end

    subgraph "Model (Application)"
        UC1[Use Case 1]
        UC2[Use Case 2]
        UC3[Use Case 3]

        VM --> UC1
        VM --> UC2
        VM --> UC3
    end

    User[User Interaction] --> Component
    Component -->|event| Hook
    Hook -->|business logic| VM
    VM -->|execute| UC1
    UC1 -->|result| VM
    VM -->|update| State
    State -->|re-render| Component

    style Component fill:#FFD700
    style VM fill:#87CEEB
    style UC1 fill:#90EE90
```

---

## 8. Component Splitting Strategy

### Before: InventoryTab (2,854 lines)

```mermaid
graph TB
    MonolithComponent["InventoryTab.jsx<br/>2,854 lines<br/><br/>❌ Too Large<br/>❌ Mixed Concerns<br/>❌ Hard to Test"]

    MonolithComponent --> State[State Management<br/>50+ useState]
    MonolithComponent --> Handlers[Event Handlers<br/>30+ functions]
    MonolithComponent --> API[API Calls<br/>20+ database calls]
    MonolithComponent --> UI[UI Rendering<br/>Complex JSX]
    MonolithComponent --> Logic[Business Logic<br/>Calculations, validations]

    style MonolithComponent fill:#ff6b6b,color:#fff
```

### After: Split into Clean Components

```mermaid
graph TB
    subgraph "Main Container"
        InventoryPage["InventoryPage.jsx<br/>200 lines<br/><br/>✅ Simple<br/>✅ Orchestration Only"]
    end

    subgraph "Child Components"
        SheetsList["SheetsList.jsx<br/>250 lines"]
        SheetFilters["SheetFilters.jsx<br/>150 lines"]
        CreateSheet["CreateSheetDialog.jsx<br/>200 lines"]
        BatchDialog["BatchDialog.jsx<br/>300 lines"]
        RemnantsList["RemnantsList.jsx<br/>250 lines"]
        InventoryStats["InventoryStats.jsx<br/>100 lines"]
    end

    subgraph "Business Logic"
        ViewModel["InventoryViewModel.js<br/>200 lines<br/><br/>✅ Testable<br/>✅ No UI Deps"]
        Hook["useInventoryViewModel.js<br/>150 lines"]
    end

    subgraph "Application Layer"
        UseCases["Use Cases<br/>8 separate files<br/>~50 lines each"]
    end

    InventoryPage --> SheetsList
    InventoryPage --> SheetFilters
    InventoryPage --> CreateSheet
    SheetsList --> BatchDialog
    InventoryPage --> RemnantsList
    InventoryPage --> InventoryStats

    InventoryPage --> Hook
    Hook --> ViewModel
    ViewModel --> UseCases

    style InventoryPage fill:#4caf50,color:#fff
    style SheetsList fill:#4caf50,color:#fff
    style SheetFilters fill:#4caf50,color:#fff
    style CreateSheet fill:#4caf50,color:#fff
    style ViewModel fill:#2196f3,color:#fff
    style UseCases fill:#9c27b0,color:#fff
```

---

## 9. Data Flow: Complete Picture

```mermaid
graph TB
    subgraph "User Interface"
        User[User] --> Button[Button Click]
    end

    subgraph "Presentation Layer"
        Button --> Component[React Component]
        Component --> Hook[useViewModel Hook]
        Hook --> ViewModel[ViewModel]
    end

    subgraph "Application Layer"
        ViewModel --> UseCase[Use Case]
        UseCase --> DTO[DTO Validation]
    end

    subgraph "Domain Layer"
        DTO --> Entity[Create Entity]
        Entity --> Rules[Apply Business Rules]
        Rules --> RepoInterface[Repository Interface]
    end

    subgraph "Infrastructure Layer"
        RepoInterface --> RepoImpl[Repository Implementation]
        RepoImpl --> Mapping[Map Entity to DB]
        Mapping --> DB[(Database)]
    end

    DB -->|data| RepoImpl
    RepoImpl -->|entity| UseCase
    UseCase -->|result| ViewModel
    ViewModel -->|state update| Hook
    Hook -->|re-render| Component
    Component -->|display| User

    style User fill:#fff,stroke:#333,stroke-width:2px
    style Component fill:#FFD700
    style ViewModel fill:#FFD700
    style UseCase fill:#87CEEB
    style Entity fill:#90EE90
    style Rules fill:#90EE90
    style RepoImpl fill:#FFB6C1
    style DB fill:#f0f0f0,stroke:#333
```

---

## 10. Error Handling Flow

```mermaid
sequenceDiagram
    participant UI as React Component
    participant VM as ViewModel
    participant UC as Use Case
    participant Repo as Repository
    participant DB as Database

    UI->>VM: submitForm(data)

    alt Validation Error
        VM->>VM: Validate input
        VM-->>UI: ValidationError
        UI->>UI: Show error message
    else Valid Input
        VM->>UC: execute(dto)

        alt Business Rule Violation
            UC->>UC: Check business rules
            UC-->>VM: BusinessRuleError
            VM-->>UI: Error message
            UI->>UI: Show error
        else Business Rules OK
            UC->>Repo: save(entity)

            alt Database Error
                Repo->>DB: INSERT
                DB-->>Repo: DB Error
                Repo-->>UC: DatabaseError
                UC-->>VM: Wrapped error
                VM-->>UI: User-friendly error
                UI->>UI: Show error & log
            else Success
                Repo->>DB: INSERT
                DB-->>Repo: Success
                Repo-->>UC: Saved entity
                UC-->>VM: Success result
                VM-->>UI: Success
                UI->>UI: Show success & update
            end
        end
    end
```

---

## 11. Testing Strategy

```mermaid
graph TB
    subgraph "Unit Tests"
        EntityTests[Domain Entity Tests<br/>✓ Business rules<br/>✓ Validations<br/>Coverage: 100%]
        VOTests[Value Object Tests<br/>✓ Immutability<br/>✓ Equality<br/>Coverage: 100%]
        ServiceTests[Domain Service Tests<br/>✓ Pure functions<br/>Coverage: 100%]
        UseCaseTests[Use Case Tests<br/>✓ Mocked repos<br/>✓ Business workflows<br/>Coverage: 95%+]
    end

    subgraph "Integration Tests"
        RepoTests[Repository Tests<br/>✓ Real database<br/>✓ CRUD operations<br/>Coverage: 80%+]
        APITests[API Integration Tests<br/>✓ External services<br/>Coverage: 70%+]
    end

    subgraph "Component Tests"
        ComponentTests[React Component Tests<br/>✓ Rendering<br/>✓ User interactions<br/>✓ Mocked ViewModels<br/>Coverage: 70%+]
    end

    subgraph "E2E Tests"
        E2ETests[End-to-End Tests<br/>✓ Critical user flows<br/>✓ Full stack<br/>Coverage: Key flows]
    end

    EntityTests -.fast & isolated.-> Unit
    VOTests -.fast & isolated.-> Unit
    ServiceTests -.fast & isolated.-> Unit
    UseCaseTests -.fast & isolated.-> Unit

    RepoTests -.slower, real DB.-> Integration
    APITests -.slower, external.-> Integration

    ComponentTests -.UI focused.-> Component

    E2ETests -.slow, comprehensive.-> E2E

    style EntityTests fill:#90EE90
    style VOTests fill:#90EE90
    style ServiceTests fill:#90EE90
    style UseCaseTests fill:#87CEEB
    style RepoTests fill:#FFB6C1
    style ComponentTests fill:#FFD700
    style E2ETests fill:#DDA0DD
```

---

## 12. Migration Phases Timeline

```mermaid
gantt
    title Clean Architecture Migration Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1: Foundation
    Domain Entities           :done,    p1a, 2024-01-01, 5d
    Value Objects            :done,    p1b, 2024-01-03, 3d
    Repository Interfaces    :done,    p1c, 2024-01-06, 3d
    Domain Services          :done,    p1d, 2024-01-08, 3d

    section Phase 2: Infrastructure
    Database Configuration   :active,  p2a, 2024-01-11, 2d
    Repository Implementations :        p2b, 2024-01-13, 5d
    External Services        :         p2c, 2024-01-16, 2d

    section Phase 3: Application
    Inventory Use Cases      :         p3a, 2024-01-18, 4d
    Sales Use Cases          :         p3b, 2024-01-22, 3d
    Other Use Cases          :         p3c, 2024-01-25, 4d
    DTOs & App Services      :         p3d, 2024-01-29, 2d

    section Phase 4: Component Split
    Split InventoryTab       :         p4a, 2024-02-01, 3d
    Split SettingsTab        :         p4b, 2024-02-04, 3d
    Split Other Tabs         :         p4c, 2024-02-07, 4d

    section Phase 5: Presentation
    Setup DI Container       :         p5a, 2024-02-11, 2d
    Create ViewModels        :         p5b, 2024-02-13, 3d
    Shared Components        :         p5c, 2024-02-16, 3d

    section Phase 6: Cleanup
    Remove Old Code          :         p6a, 2024-02-19, 2d
    Code Quality             :         p6b, 2024-02-21, 2d
    Performance              :         p6c, 2024-02-23, 2d

    section Phase 7: Testing & Docs
    Write Tests              :         p7a, 2024-02-26, 3d
    Write Documentation      :         p7b, 2024-02-29, 2d
    CI/CD Setup              :         p7c, 2024-03-02, 1d
    Final Review             :         p7d, 2024-03-03, 1d
```

---

## 13. Before & After Metrics

```mermaid
graph LR
    subgraph "Before Refactoring"
        direction TB
        B1["Largest File<br/>2,854 lines"]
        B2["Components Over 1000 Lines<br/>5 files"]
        B3["Test Coverage<br/><50%"]
        B4["Dependency Violations<br/>50+"]
        B5["Code Duplication<br/>~30%"]
        B6["Cyclomatic Complexity<br/>35+ average"]

        style B1 fill:#ff6b6b,color:#fff
        style B2 fill:#ff6b6b,color:#fff
        style B3 fill:#ff6b6b,color:#fff
        style B4 fill:#ff6b6b,color:#fff
        style B5 fill:#ff6b6b,color:#fff
        style B6 fill:#ff6b6b,color:#fff
    end

    subgraph "After Refactoring"
        direction TB
        A1["Largest File<br/><300 lines"]
        A2["Components Over 1000 Lines<br/>0 files"]
        A3["Test Coverage<br/>>80%"]
        A4["Dependency Violations<br/>0"]
        A5["Code Duplication<br/><10%"]
        A6["Cyclomatic Complexity<br/><10 average"]

        style A1 fill:#4caf50,color:#fff
        style A2 fill:#4caf50,color:#fff
        style A3 fill:#4caf50,color:#fff
        style A4 fill:#4caf50,color:#fff
        style A5 fill:#4caf50,color:#fff
        style A6 fill:#4caf50,color:#fff
    end
```

---

## 14. Directory Structure Comparison

### Before

```
src/
├── data/               (Database & repositories)
├── features/           (Massive components with mixed concerns)
├── services/           (God services with everything)
├── shared/             (Good structure)
└── presentation/       (Only layouts)
```

### After

```mermaid
graph TB
    src[src/]

    src --> domain[domain/]
    domain --> entities[entities/]
    domain --> repos[repositories/]
    domain --> vo[valueObjects/]
    domain --> domsvc[services/]

    src --> app[application/]
    app --> uc[useCases/]
    app --> dto[dto/]
    app --> appsvc[services/]

    src --> infra[infrastructure/]
    infra --> db[database/]
    infra --> ext[external/]
    db --> dexie[dexie/]
    db --> repoimpl[repositories/]

    src --> pres[presentation/]
    pres --> pages[pages/]
    pres --> layouts[layouts/]
    pres --> vm[viewModels/]
    pres --> hooks[hooks/]
    pres --> di[di/]

    src --> shared[shared/]
    shared --> comp[components/]
    shared --> hooks2[hooks/]
    shared --> utils[utils/]

    style domain fill:#90EE90
    style app fill:#87CEEB
    style infra fill:#FFB6C1
    style pres fill:#FFD700
    style shared fill:#DDA0DD
```

---

## Summary

These diagrams provide a visual guide to understanding:

1. **Clean Architecture Layers** - How layers depend on each other
2. **Dependency Flow** - Before/after comparison of dependencies
3. **Feature Architecture** - Example of inventory feature structure
4. **Use Case Flow** - Sequence diagram for creating an invoice
5. **Dependency Injection** - How DI container wires everything together
6. **Repository Pattern** - Implementation of repository pattern
7. **MVVM Pattern** - How ViewModels separate concerns
8. **Component Splitting** - Strategy for breaking down large components
9. **Data Flow** - Complete picture of data flow through all layers
10. **Error Handling** - How errors propagate and are handled
11. **Testing Strategy** - Different levels of testing
12. **Migration Timeline** - Gantt chart showing the migration schedule
13. **Metrics** - Before/after comparison of quality metrics
14. **Directory Structure** - New folder organization

Use these diagrams in:
- Architecture presentations
- Developer onboarding
- Code reviews
- Documentation
- Planning sessions

All diagrams are in Mermaid format and can be rendered in GitHub, GitLab, documentation tools, or using Mermaid Live Editor.
