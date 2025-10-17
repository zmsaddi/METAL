# نظام إدارة الصفائح المعدنية
## Metal Sheets Management System

[![React](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org/)
[![Electron](https://img.shields.io/badge/Electron-28.3-47848f.svg)](https://www.electronjs.org/)
[![MUI](https://img.shields.io/badge/MUI-5.14-007FFF.svg)](https://mui.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

نظام متكامل لإدارة مشروع الصفائح المعدنية مع دعم كامل للغة العربية والتخطيط من اليمين لليسار (RTL).

A complete system for managing metal sheets business with full Arabic language and RTL layout support.

---

## 🌟 Features / المميزات

### Core Features
- 📊 **لوحة التحكم** - Dashboard with business metrics
- 🛒 **إدارة المبيعات** - Sales and invoicing management
- 👥 **إدارة الزبائن** - Customer management with statements
- 🚚 **إدارة الموردين** - Supplier management with purchases
- 📦 **إدارة المخزون** - Inventory (batches, remnants, movements)
- 💰 **المصروفات** - Expense tracking
- 💳 **الدفعات** - Payment records
- 📈 **التقارير** - Reports and analytics
- ⚙️ **الإعدادات** - System settings

### Technical Features
- 🌐 **Offline-First** - Works without internet connection
- 🔒 **Data Encryption** - Secure data storage with AES-GCM
- 🖨️ **Printing** - PDF and thermal printer support
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🌍 **RTL Support** - Full Arabic layout support
- 🎨 **Modern UI** - Material Design with MUI
- ⚡ **Fast Performance** - Optimized for speed
- 🔄 **Auto-Save** - Never lose your work

---

## 🚀 Quick Start / البداية السريعة

### Prerequisites / المتطلبات
- Node.js 18+
- npm or yarn
- Windows 10/11 (for Electron build)

### Installation / التثبيت

1. **Clone the repository / استنساخ المشروع**
```bash
git clone <repository-url>
cd MY-main
```

2. **Install dependencies / تثبيت التبعيات**
```bash
npm install
```

3. **Create environment file / إنشاء ملف البيئة**
```bash
cp .env.example .env
```

4. **Start development server / تشغيل السيرفر**
```bash
npm run dev
```

5. **Run as Electron app / تشغيل كتطبيق Electron**
```bash
npm run electron
```

---

## 📖 Documentation / التوثيق

- [Architecture](./docs/architecture.md) - System architecture and design patterns
- [Components](./docs/components.md) - Component library and usage
- [CHANGELOG](./CHANGELOG.md) - Version history and changes
- [TODO](./TODO.md) - Development roadmap and tasks

---

## 🛠️ Development / التطوير

### Available Scripts

```bash
# Development
npm run dev              # Start Vite dev server
npm run electron         # Run Electron app with hot reload

# Building
npm run build            # Build for production
npm run electron:build   # Package Electron app

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
npm run format           # Format code with Prettier

# Testing
npm test                 # Run tests
npm run test:ui          # Run tests with UI
npm run test:coverage    # Generate coverage report
```

### Project Structure

```
src/
├── app/                 # Main app entry point
├── features/           # Feature modules (current)
├── presentation/       # Presentation layer (new structure)
│   ├── layouts/       # Layout components
│   ├── features/      # Feature-specific components
│   └── components/    # Shared UI components
├── state/             # State management (Zustand)
│   ├── stores/        # Store definitions
│   └── hooks/         # Custom hooks
├── data/              # Data layer
│   ├── repositories/  # Data access layer
│   └── schemas/       # Validation schemas
├── services/          # Business logic
│   ├── database/      # Database operations
│   ├── logger/        # Logging service
│   ├── errorHandler/ # Error handling
│   └── performance/   # Performance monitoring
├── shared/            # Shared utilities
│   ├── components/    # Shared components
│   ├── hooks/         # Shared hooks
│   └── theme/         # Theme configuration
└── routes/            # Routing configuration
```

### Git Workflow

This project uses:
- **Husky** for Git hooks
- **ESLint** for code linting
- **Prettier** for code formatting
- **Commitlint** for commit message validation

#### Commit Message Format

```
<type>(<scope>): <subject>

Examples:
feat(inventory): add batch cutting functionality
fix(sales): correct invoice total calculation
docs(readme): update installation instructions
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `revert`, `build`, `ci`

---

## 🧪 Testing / الاختبار

### Running Tests

```bash
npm test                 # Run all tests
npm run test:ui          # Open Vitest UI
npm run test:coverage    # Generate coverage report
```

### Writing Tests

```javascript
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

---

## 🎨 Theme & Styling / المظهر والتنسيق

### Theme Configuration
- RTL/LTR support with automatic switching
- Responsive typography
- Custom color palette
- Material Design components

### Colors
- **Primary**: Blue (#1565c0) - Main actions
- **Secondary**: Red (#c62828) - Alerts
- **Success**: Green (#2e7d32) - Success states
- **Warning**: Orange (#f57c00) - Warnings
- **Error**: Red (#c62828) - Errors

---

## 📊 Database / قاعدة البيانات

### Technology
- **IndexedDB** - Browser-based database
- **Encryption**: AES-GCM for sensitive data
- **Capacity**: Unlimited (browser dependent)

### Tables
- Users, Customers, Suppliers
- Invoices, Invoice Items
- Batches, Remnants, Movements
- Expenses, Payments
- Settings, Currencies, Payment Methods
- Metal Types, Grades, Finishes

---

## 🖨️ Printing / الطباعة

### Supported Formats
- **A4 PDF** - Full invoice (portrait/landscape)
- **A5 PDF** - Compact invoice
- **Thermal 58mm** - Thermal receipt printer
- **Thermal 80mm** - Thermal invoice printer

### Features
- Custom templates
- RTL support
- QR codes and barcodes
- Company logo and branding

---

## 🔐 Security / الأمان

### Data Security
- AES-GCM encryption for sensitive data
- Bcrypt password hashing
- Secure session management
- Auto-logout on inactivity

### Best Practices
- Never commit `.env` files
- Use strong encryption keys
- Regular security updates
- Session timeout after 10 minutes

---

## 🚧 Roadmap / خارطة الطريق

See [TODO.md](./TODO.md) for detailed development plan.

### Current Phase: Phase 0 - Foundation ✅
- [x] Project setup
- [x] Git hooks and linting
- [x] Theme system
- [x] Router configuration
- [x] Testing setup
- [x] Documentation

### Next: Phase 1 - Navigation (Week 2)
- [ ] TopBar component
- [ ] Mobile navigation
- [ ] Keyboard shortcuts
- [ ] User menu

---

## 🤝 Contributing / المساهمة

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Make your changes
3. Run tests: `npm test`
4. Commit with conventional format: `git commit -m 'feat: add amazing feature'`
5. Push to branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

---

## 📝 License / الترخيص

**Proprietary** - All rights reserved.

This software is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

---

## 👨‍💻 Authors / المطورون

**Development Team**

---

## 🐛 Bug Reports / الإبلاغ عن الأخطاء

If you find a bug, please create an issue with:
- Clear description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details (OS, browser, version)

---

## 📞 Support / الدعم الفني

For support and questions:
- Create an issue in the repository
- Contact the development team

---

## 🙏 Acknowledgments / شكر وتقدير

- **React** - UI library
- **Material-UI** - Component library
- **Electron** - Desktop framework
- **Vite** - Build tool
- **Vitest** - Testing framework

---

**Version**: 1.0.0
**Last Updated**: 2025-10-17
**Status**: Active Development - Phase 0

---

Made with ❤️ for Metal Sheets Business
