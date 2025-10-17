# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Phase 5: SQL.js to Dexie Migration (2025-10-17) ✅ COMPLETE

#### Fixed
- Converted 6 database service files from SQL.js to Dexie (currencies, profile, services, paymentMethods, metalTypes, users)
- Fixed "Cannot read properties of null (reading 'prepare')" error in addCurrency
- Fixed getAllUsers SQL.js error in SettingsTab
- Fixed expense_categories table missing error
- Fixed useStores.js import error

#### Changed
- All SettingsTab database operations now use Dexie instead of SQL.js
- 29 functions converted to async/await patterns
- Manual JOINs using Map for getGrades() and getFinishes()
- Current user retrieval from localStorage auth-store
- Removed SQL.js transaction management (Dexie handles automatically)

#### Impact
- SettingsTab fully functional: company profile, currencies, payment methods, service types, metal types/grades/finishes, user management
- Code reduced by 99 lines across 6 files
- Zero SQL.js errors in SettingsTab

### Phase 4: Secondary Tabs Refactoring (2025-10-17) ✅ COMPLETE

#### Added
- ExpensesRepository and ExpenseCategoriesRepository
- Real-time dashboard statistics from 6 repositories
- ReportsTab with 5 comprehensive report types
- Gradient statistics cards throughout
- Date filtering with presets (today, month, year)
- Arabic number formatting (ar-EG locale)

#### Changed
- Dashboard enhanced with Promise.all for parallel loading
- ReportsTab refactored with 8 repositories (1,309 lines)
- ExpensesTab refactored with repository pattern (773 lines)
- Database schema version 3 with expense_categories migration

#### Status
- 6 of 9 tabs modernized (66.7%)
- 9 of 9 tabs functional (100%)

### Phase 3: Additional Features (2025-10-17) ✅ COMPLETE

#### Added
- PaymentsTab with repository pattern
- CustomersTab with repository pattern
- SuppliersTab with repository pattern
- Multiple repositories (Customers, Suppliers, Payments, Invoices, Batches, Sheets)

### Phase 2: Core Tab Implementations (2025-10-17) ✅ COMPLETE

#### Added
- Repository pattern for data layer
- Zod validation schemas with Arabic messages
- Multiple repositories created

### Phase 1: Top Navigation & Layout (2025-10-17) ✅ COMPLETE

#### Added
- TopBar component with 9 responsive navigation tabs
- Keyboard shortcuts (Ctrl+1-9) for quick navigation
- MainLayout wrapper with Suspense boundaries
- MobileDrawer for mobile navigation (right-side, RTL)
- UserMenu with profile/settings/logout options
- Breadcrumbs navigation with RTL support

#### Changed
- Navigation changed from drawer-based to TopBar with routing
- All pages now have bookmarkable URLs (#/dashboard, #/sales, etc.)

### Phase 0: Project Foundation (2025-10-17) ✅ COMPLETE

#### Added
- Project structure with feature-based architecture
- Git hooks with Husky for code quality
- ESLint v9 with flat config format
- Prettier configuration
- Commitlint for conventional commits
- Theme system with RTL/LTR support
- React Router with HashRouter (Electron compatible)
- Vitest and React Testing Library setup
- Logger service for centralized logging
- Error handler service for consistent error handling
- Performance monitoring service
- `.env.example` for environment variables
- Architecture documentation (455 lines)
- Component documentation (565 lines)
- CHANGELOG.md (this file)

#### Changed
- Migrated from tab-based navigation to route-based navigation
- Updated folder structure to presentation/state/data/services pattern

---

## [1.0.0] - Previous Version (Before Redesign)

### Features
- Dashboard with business metrics
- Sales management with invoicing
- Customer management with account statements
- Supplier management with purchase tracking
- Inventory management (batches, remnants, movements)
- Expense tracking
- Payment records
- Reports and analytics
- Settings management
- Arabic/RTL layout support
- IndexedDB local storage
- Session management with auto-logout
- Data encryption for sensitive information
- Print functionality (PDF and Thermal)

### Known Issues (Being Addressed in Redesign)
- Drawer navigation takes too much horizontal space
- No URL routing (tab-based navigation)
- Monolithic App.jsx file
- State management with 164+ useState variables
- Some performance issues with large datasets
- Limited mobile responsiveness
- No comprehensive testing

---

## Version History

### [1.0.0] - Initial Release
- First stable version
- Core functionality implemented
- Arabic language support
- Offline-first architecture

---

## Upgrade Notes

### From v1.0.0 to v2.0.0 (Planned)
- **Breaking Changes**:
  - Navigation changed from tabs to routes
  - State management migrated to Zustand
  - Component structure reorganized
  - Some component APIs changed

- **Migration Steps**:
  1. Review new routing structure
  2. Update bookmarks (if applicable)
  3. Clear browser cache and localStorage
  4. Test all workflows
  5. Report any issues

- **Data Migration**:
  - Database schema will be automatically upgraded
  - No data loss expected
  - Backup recommended before upgrade

---

## Contributing

When adding entries to this changelog:

1. **Group changes** under Added, Changed, Deprecated, Removed, Fixed, Security
2. **Link to issues/PRs** when applicable
3. **Keep it concise** but descriptive
4. **Date format**: YYYY-MM-DD
5. **Version format**: [MAJOR.MINOR.PATCH]

### Categories:
- **Added**: New features
- **Changed**: Changes to existing functionality
- **Deprecated**: Soon-to-be removed features
- **Removed**: Removed features
- **Fixed**: Bug fixes
- **Security**: Security fixes

---

**Maintained by**: Development Team
**Last Updated**: 2025-10-17
