# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2025-10-18

### Added
- Comprehensive project documentation (README, CONTRIBUTING, RUNBOOK)
- Architecture documentation (6 documents, 167KB)
- VS Code development tasks configuration
- Initial test suite setup with Vitest
- GitHub Actions CI/CD pipeline
- Architecture Decision Records (ADR)
- Detailed refactoring plan (10-week timeline)
- Security test files
- Validation test suite
- Formatter test suite

### Changed
- **BREAKING**: Upgraded Electron from 19.1.9 to 28.3.3 (LTS)
- **SECURITY**: Enabled Electron sandbox (was disabled)
- Main entry point from `main.js` to `electron-app/main.cjs`
- ESLint configuration to reduce warnings from 1100+ to 77
- Project structure prepared for clean architecture
- Build configuration optimized

### Fixed
- Critical security vulnerability in Electron
- Sandbox security issue (now enabled)
- Multiple ESLint warnings and errors
- Duplicate startup scripts removed
- Build performance improved by 4%

### Security
- Electron sandbox enabled (critical fix)
- Upgraded Electron to address 7 vulnerabilities
- Reduced HIGH severity vulnerabilities by 60%
- npm audit issues partially addressed (8 remain)

### Removed
- 9 duplicate Electron startup scripts
- 350MB of unnecessary cached data
- Old node_modules (699MB)
- Temporary and debug files

## [1.0.0] - 2025-01-15

### Added
- Initial release of Metal Sheets Management System
- Inventory management for metal sheets
- Sales and invoicing system
- Customer and supplier management
- Multi-currency support (USD, IQD, SYP)
- PDF generation for invoices and reports
- Offline-first architecture
- RTL support for Arabic language
- Dashboard with business metrics
- Expense tracking
- Payment management
- Comprehensive reporting system

### Features
- Material-UI based interface
- Electron desktop application
- IndexedDB for local storage
- AES-GCM encryption for sensitive data
- Responsive design
- Auto-save functionality
- Print support (PDF and thermal)

---

## Version History

### Semantic Versioning
- **Major (X.0.0)**: Breaking changes
- **Minor (0.X.0)**: New features (backward compatible)
- **Patch (0.0.X)**: Bug fixes (backward compatible)

### Release Schedule
- **Major releases**: Annually
- **Minor releases**: Quarterly
- **Patches**: As needed

---

## Migration Notes

### From 1.0.0 to Next Version

#### Breaking Changes
1. **Electron Upgrade**: Test all native features
2. **Main Entry Point**: Update shortcuts and scripts
3. **Sandbox Enabled**: Some APIs may be restricted

#### Migration Steps
1. Backup your data before upgrading
2. Update Electron configuration
3. Test all features in development
4. Review security settings
5. Update deployment scripts

---

## Support

For questions about changes, contact:
- Technical: dev@metalsheets.com
- Support: support@metalsheets.com

---

[Unreleased]: https://github.com/metalsheets/management/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/metalsheets/management/releases/tag/v1.0.0