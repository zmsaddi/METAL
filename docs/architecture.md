# Architecture Documentation

## Overview
Metal Sheets Management System - Modern React Application Architecture

## Technology Stack

### Frontend Framework
- **React 18** - UI library with hooks
- **React Router DOM** - Client-side routing with HashRouter (Electron compatible)
- **Material-UI (MUI) v5** - UI component library

### State Management
- **Zustand** - Lightweight state management (planned)
- **React Hooks** - Local component state

### Data Layer
- **IndexedDB** - Browser-based database
- **Dexie.js** - IndexedDB wrapper (planned)
- **Repository Pattern** - Data abstraction layer (planned)

### Styling
- **Emotion** - CSS-in-JS
- **MUI Theme System** - Customizable theming
- **RTL Support** - stylis-plugin-rtl for Arabic layout

### Build Tools
- **Vite** - Fast build tool and dev server
- **Electron** - Desktop application wrapper
- **Electron Builder** - Package and distribute

### Code Quality
- **ESLint** - JavaScript linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Commitlint** - Commit message validation

### Testing
- **Vitest** - Unit testing framework
- **React Testing Library** - Component testing

## Architecture Patterns

### 1. Feature-Based Structure
```
src/
├── features/          # Feature modules (domain-based)
├── presentation/      # Presentation layer (UI components)
├── state/            # State management (Zustand stores)
├── data/             # Data layer (repositories, schemas)
├── services/         # Business logic services
├── shared/           # Shared utilities and components
└── routes/           # Routing configuration
```

### 2. Layered Architecture
- **Presentation Layer**: UI components, layouts
- **State Layer**: Application state management
- **Data Layer**: Database operations, repositories
- **Service Layer**: Business logic, utilities

### 3. Repository Pattern
- Abstract database operations
- Consistent API for data access
- Easy to test and mock
- Supports migration to different databases

### 4. Component Composition
- Atomic design principles
- Reusable components
- Prop drilling avoided with proper state management
- Container/Presentational pattern

## Routing Strategy

### HashRouter
- Uses `#/` URLs for Electron compatibility
- No server-side configuration needed
- Bookmarkable routes
- Browser back/forward support

### Route Structure
```
#/dashboard     - Dashboard
#/sales         - Sales management
#/customers     - Customer management
#/suppliers     - Supplier management
#/inventory     - Inventory management
#/expenses      - Expense tracking
#/payments      - Payment records
#/reports       - Reports and analytics
#/settings      - Application settings
```

### Lazy Loading
- All routes are lazy-loaded
- Reduces initial bundle size
- Faster first load
- Code splitting per route

## State Management

### Current Approach
- Local state with useState
- Props drilling for shared state

### Planned Approach (Zustand)
- Centralized stores per domain
- Simple API, no boilerplate
- DevTools integration
- Middleware support

### Store Organization
```
state/
├── stores/
│   ├── authStore.js       # Authentication state
│   ├── uiStore.js         # UI state (theme, language, etc)
│   ├── salesStore.js      # Sales data
│   ├── inventoryStore.js  # Inventory data
│   └── ...
└── hooks/
    └── useStores.js       # Custom hooks for stores
```

## Data Layer

### IndexedDB Schema
- 18+ tables for business data
- Encrypted sensitive data (AES-GCM)
- Versioning and migrations
- Indexes for performance

### Repository Pattern (Planned)
```javascript
class BaseRepository {
  constructor(tableName) {...}
  async findAll() {...}
  async findById(id) {...}
  async create(data) {...}
  async update(id, data) {...}
  async delete(id) {...}
}

class SalesRepository extends BaseRepository {
  constructor() {
    super('invoices');
  }

  async findByCustomer(customerId) {...}
  async findByDateRange(start, end) {...}
}
```

## Theme System

### RTL/LTR Support
- Dynamic direction switching
- Emotion cache for RTL (stylis-plugin-rtl)
- Theme recreation on direction change
- Document-level direction attributes

### Color Palette
- Primary: Blue (#1565c0)
- Secondary: Red (#c62828)
- Success: Green (#2e7d32)
- Warning: Orange (#f57c00)
- Error: Red (#c62828)

### Responsive Typography
- Fluid font sizes across breakpoints
- Cairo font for Arabic
- Roboto font for English

### Component Overrides
- Custom button styles
- Card shadows and borders
- Dialog border radius
- Table styling

## Performance Optimizations

### Current
- Lazy loading routes
- Code splitting
- Emotion caching

### Planned
- Virtual scrolling (react-window)
- Pagination for large lists
- useMemo for expensive calculations
- useCallback for event handlers
- Debounced search inputs
- Image optimization

## Security

### Data Encryption
- AES-GCM for sensitive data
- Encrypted passwords (bcrypt)
- Secure session management

### Session Management
- localStorage-based sessions
- Auto-logout on inactivity
- Activity tracking
- Session expiry (10 minutes default)

## Error Handling

### Error Boundaries
- Global error boundary
- Feature-specific error boundaries
- Graceful fallback UI

### Error Handler Service
- Centralized error handling
- User-friendly error messages
- Error logging
- Error recovery strategies

## Development Workflow

### Git Workflow
- Feature branches
- Conventional commits
- Pre-commit linting
- Commit message validation

### Testing Strategy
- Unit tests for utilities
- Component tests for UI
- Integration tests for features
- E2E tests (planned)

### Build Process
1. Development: `npm run dev`
2. Build: `npm run build`
3. Electron: `npm run electron`
4. Package: `npm run electron:build`

## Future Enhancements

### Phase 1 (Weeks 1-2)
- TopBar navigation (replace drawer)
- Mobile-friendly layout
- Keyboard shortcuts

### Phase 2 (Weeks 3-5)
- Zustand state management
- Repository pattern
- Zod validation

### Phase 3 (Weeks 5-8)
- Heavy feature refactoring (Inventory, Sales)
- Virtual scrolling
- Advanced search and filters

### Phase 4 (Weeks 9-10)
- Secondary features (Customers, Suppliers, Settings)
- Import/Export functionality

### Phase 5 (Weeks 11-13)
- Printing system (PDF, Thermal)
- Report generation

### Phase 6 (Weeks 13-15)
- UX enhancements
- Accessibility
- Performance optimization
- Comprehensive testing

### Phase 7 (Week 16)
- Documentation
- Training materials
- Production release

## Deployment

### Electron Packaging
- Platform: Windows (NSIS installer)
- Includes bundled app + runtime
- Auto-update mechanism (planned)
- Uninstaller included

### Distribution
- Standalone installer
- No server required
- Offline-first by design
- Local data storage

## Monitoring & Logging

### Logger Service
- Log levels (DEBUG, INFO, WARN, ERROR)
- Structured logging
- Performance logging
- Development-only verbose logs

### Performance Monitor
- Measure operation durations
- Memory usage tracking
- Component render profiling
- Navigation timing

## Documentation Standards

### Code Comments
- JSDoc for functions and classes
- Inline comments for complex logic
- README for each major module

### Component Documentation
- Prop types and descriptions
- Usage examples
- Known issues and limitations

### API Documentation
- Service method signatures
- Parameter descriptions
- Return value types
- Error handling

---

**Last Updated**: 2025-10-17
**Version**: 1.0.0
**Status**: Active Development - Phase 0
