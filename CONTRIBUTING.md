# Contributing to Metal Sheets Management System

Thank you for your interest in contributing to the Metal Sheets Management System! This document provides guidelines and instructions for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Architecture Guidelines](#architecture-guidelines)

## 📜 Code of Conduct

### Our Standards

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Public or private harassment
- Publishing others' private information
- Any conduct that could reasonably be considered inappropriate

## 🚀 Getting Started

### Prerequisites

1. **Node.js** v20.0.0 or higher
2. **npm** v9.0.0 or higher
3. **Git** with configured user name and email
4. **VS Code** (recommended) with extensions:
   - ESLint
   - Prettier
   - React snippets
   - GitLens

### Setting Up Development Environment

1. Fork the repository
2. Clone your fork:
```bash
git clone https://github.com/YOUR_USERNAME/metal-sheets-management.git
cd metal-sheets-management
```

3. Add upstream remote:
```bash
git remote add upstream https://github.com/metalsheets/management.git
```

4. Install dependencies:
```bash
npm install
```

5. Create a branch:
```bash
git checkout -b feature/your-feature-name
```

6. Start development:
```bash
npm run dev        # Start Vite
npm run electron   # Start Electron
```

## 💻 Development Workflow

### Branch Naming Convention

- `feature/` - New features
- `fix/` - Bug fixes
- `refactor/` - Code refactoring
- `docs/` - Documentation updates
- `test/` - Test additions
- `chore/` - Maintenance tasks

Examples:
- `feature/add-export-functionality`
- `fix/invoice-calculation-error`
- `refactor/split-settings-component`

### Development Process

1. **Update your fork**:
```bash
git fetch upstream
git checkout main
git merge upstream/main
```

2. **Create feature branch**:
```bash
git checkout -b feature/your-feature
```

3. **Make changes**:
   - Write clean, documented code
   - Follow coding standards
   - Add tests for new features
   - Update documentation

4. **Test your changes**:
```bash
npm run lint       # Check linting
npm run test       # Run tests
npm run build      # Ensure build works
```

5. **Commit changes** (see Commit Guidelines)

6. **Push to your fork**:
```bash
git push origin feature/your-feature
```

7. **Create Pull Request**

## 📝 Coding Standards

### JavaScript/React

1. **File Structure**:
```javascript
// 1. Imports (grouped and ordered)
import React, { useState, useEffect } from 'react';
import { Box, Button } from '@mui/material';

import { formatCurrency } from '@/utils/formatters';
import { CustomerService } from '@/services/customers';

import './Component.css';

// 2. Component
export function Component() {
  // 3. State declarations
  const [data, setData] = useState(null);

  // 4. Effects
  useEffect(() => {
    // Effect logic
  }, []);

  // 5. Handlers
  const handleClick = () => {
    // Handler logic
  };

  // 6. Render
  return (
    <Box>
      {/* JSX */}
    </Box>
  );
}
```

2. **Component Rules**:
   - Max 300 lines per component
   - Extract complex logic to custom hooks
   - Use functional components with hooks
   - PropTypes or TypeScript for props

3. **Naming Conventions**:
   - Components: PascalCase (`UserProfile`)
   - Functions: camelCase (`calculateTotal`)
   - Constants: UPPER_SNAKE_CASE (`MAX_ITEMS`)
   - Files: PascalCase for components, camelCase for utilities

4. **Code Quality**:
   - No console.log in production code
   - Handle all promise rejections
   - Add loading and error states
   - Implement proper error boundaries

### CSS/Styling

1. Use Material-UI's `sx` prop or `styled` components
2. Follow mobile-first approach
3. Support RTL layout
4. Use theme variables for colors/spacing

### Database/Services

1. All database operations through repositories
2. Validate data before database operations
3. Handle errors gracefully
4. Use transactions for related operations

## 🧪 Testing Guidelines

### Test Structure

```javascript
describe('ComponentName', () => {
  describe('Rendering', () => {
    it('should render without errors', () => {
      // Test
    });

    it('should display correct initial state', () => {
      // Test
    });
  });

  describe('User Interactions', () => {
    it('should handle click events', () => {
      // Test
    });
  });

  describe('Data Handling', () => {
    it('should load data on mount', () => {
      // Test
    });
  });
});
```

### Coverage Requirements

- **Minimum**: 80% line coverage
- **Target**: 90% line coverage
- **Critical paths**: 100% coverage

### What to Test

1. **Components**:
   - Rendering with different props
   - User interactions
   - State changes
   - Error states

2. **Services**:
   - Happy path
   - Error handling
   - Edge cases
   - Data validation

3. **Utilities**:
   - All exported functions
   - Different input types
   - Boundary conditions

## 📬 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation only
- **style**: Formatting, missing semicolons, etc.
- **refactor**: Code change that neither fixes a bug nor adds a feature
- **perf**: Performance improvement
- **test**: Adding missing tests
- **chore**: Maintenance tasks

### Examples

```bash
feat(inventory): add batch import functionality

- Added CSV import for batches
- Added validation for import data
- Added progress indicator
- Updated documentation

Closes #123
```

```bash
fix(sales): correct invoice total calculation

The invoice total was not including tax.
This fixes the calculation to include all fees.

Fixes #456
```

### Commit Rules

1. Use present tense ("add" not "added")
2. Use imperative mood ("move" not "moves")
3. First line max 72 characters
4. Reference issues and PRs
5. Be descriptive but concise

## 🔄 Pull Request Process

### Before Submitting

1. ✅ Update from upstream main
2. ✅ Run all tests (`npm test`)
3. ✅ Run linting (`npm run lint`)
4. ✅ Build successfully (`npm run build`)
5. ✅ Update documentation
6. ✅ Add tests for new features
7. ✅ Ensure no console.logs
8. ✅ Check for security issues (`npm audit`)

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Added new tests
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests added/updated
```

### Review Process

1. **Automated Checks**: CI/CD runs tests and linting
2. **Code Review**: At least one maintainer review
3. **Testing**: Manual testing for UI changes
4. **Approval**: Maintainer approves
5. **Merge**: Squash and merge to main

## 🏗️ Architecture Guidelines

### Clean Architecture Principles

1. **Dependency Rule**: Dependencies point inward
2. **Layer Separation**: Clear boundaries between layers
3. **Single Responsibility**: Each module has one reason to change
4. **Dependency Injection**: Inject dependencies, don't create them

### Layer Structure

```
src/
├── domain/           # Business logic (no dependencies)
├── application/      # Use cases
├── infrastructure/   # External services
├── presentation/     # UI components
└── shared/          # Cross-cutting concerns
```

### Component Guidelines

1. **Max Lines**: 300 per component
2. **Single Responsibility**: One component, one purpose
3. **Composition**: Prefer composition over inheritance
4. **Props**: Validate all props
5. **State**: Minimize state, derive when possible

### Service Guidelines

1. **Interface First**: Define interface before implementation
2. **Error Handling**: Always handle errors
3. **Logging**: Log important operations
4. **Testing**: 100% coverage for critical services

## 🐛 Reporting Issues

### Bug Reports

Include:
1. **Description**: Clear description of the bug
2. **Steps to Reproduce**: Detailed steps
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Screenshots**: If applicable
6. **Environment**: OS, browser, version
7. **Console Errors**: Any error messages

### Feature Requests

Include:
1. **Problem**: What problem does this solve?
2. **Solution**: Proposed solution
3. **Alternatives**: Other solutions considered
4. **Additional Context**: Mockups, examples

## 🎯 Priority Labels

- **P0**: Critical - System unusable
- **P1**: High - Major functionality affected
- **P2**: Medium - Minor functionality affected
- **P3**: Low - Nice to have

## 📚 Resources

- [React Documentation](https://reactjs.org/docs)
- [Electron Documentation](https://www.electronjs.org/docs)
- [Material-UI Documentation](https://mui.com/material-ui/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Conventional Commits](https://www.conventionalcommits.org/)

## 🤝 Getting Help

- **Discord**: [Join our Discord](https://discord.gg/metalsheets)
- **Issues**: [GitHub Issues](https://github.com/metalsheets/management/issues)
- **Email**: dev@metalsheets.com

## 📄 License

By contributing, you agree that your contributions will be licensed under the same license as the project.

---

Thank you for contributing to the Metal Sheets Management System! 🎉