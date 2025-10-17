# Component Documentation

## Overview
Component library and usage guidelines for Metal Sheets Management System.

## Component Structure

### Atomic Design Principles
```
components/
├── atoms/          # Basic building blocks (Button, Input, Icon)
├── molecules/      # Simple combinations (SearchBar, FormField)
├── organisms/      # Complex components (DataTable, FormDialog)
└── templates/      # Page layouts (DashboardLayout, FormLayout)
```

## Core Components

### Layout Components

#### MainLayout
**Location**: `src/presentation/layouts/MainLayout.jsx`
**Purpose**: Main application layout wrapper
**Props**:
- `children` (ReactNode) - Page content

**Usage**:
```jsx
<MainLayout>
  <Dashboard />
</MainLayout>
```

#### TopBar
**Location**: `src/presentation/layouts/TopBar.jsx`
**Purpose**: Top navigation bar with tabs
**Props**:
- `activeTab` (number) - Currently active tab index
- `onTabChange` (function) - Tab change handler
- `tabs` (array) - Array of tab configurations

**Usage**:
```jsx
<TopBar
  activeTab={0}
  onTabChange={(index) => navigate(routes[index])}
  tabs={navigationTabs}
/>
```

### Common Components

#### UnifiedFormDialog
**Location**: `src/shared/components/common/forms/UnifiedFormDialog.jsx`
**Purpose**: Reusable form dialog for CRUD operations
**Props**:
- `open` (boolean) - Dialog open state
- `onClose` (function) - Close handler
- `onSubmit` (function) - Form submit handler
- `title` (string) - Dialog title
- `submitText` (string) - Submit button text
- `cancelText` (string|null) - Cancel button text (null to hide)
- `loading` (boolean) - Loading state
- `maxWidth` (string) - Dialog max width ('xs', 'sm', 'md', 'lg', 'xl')
- `children` (ReactNode) - Form fields

**Usage**:
```jsx
<UnifiedFormDialog
  open={openDialog}
  onClose={() => setOpenDialog(false)}
  onSubmit={handleSubmit}
  title="إضافة عميل جديد"
  submitText="حفظ"
  cancelText="إلغاء"
  loading={saving}
  maxWidth="sm"
>
  <TextField label="الاسم" {...} />
  <TextField label="الهاتف" {...} />
</UnifiedFormDialog>
```

#### WeightPriceEntry
**Location**: `src/shared/components/common/WeightPriceEntry.jsx`
**Purpose**: Input component for weight and price calculations
**Props**:
- `formData` (object) - Form data object
- `setFormData` (function) - Update form data
- `mode` (string) - 'per_sheet' or 'total_weight'
- `disabled` (boolean) - Disable inputs
- `quantity` (number) - Number of sheets

**Usage**:
```jsx
<WeightPriceEntry
  formData={batchData}
  setFormData={setBatchData}
  mode="per_sheet"
  quantity={50}
/>
```

#### LanguageSwitcher
**Location**: `src/shared/components/common/LanguageSwitcher.jsx`
**Purpose**: Switch between Arabic and English
**Props**:
- `variant` (string) - 'buttons' or 'select'
- `size` (string) - 'small', 'medium', 'large'
- `reloadOnChange` (boolean) - Reload page on change

**Usage**:
```jsx
<LanguageSwitcher variant="buttons" size="medium" />
```

### Data Display Components

#### DataTable (Planned)
**Purpose**: Reusable data table with sorting, filtering, pagination
**Props**:
- `columns` (array) - Column definitions
- `data` (array) - Table data
- `loading` (boolean) - Loading state
- `pagination` (object) - Pagination config
- `onSort` (function) - Sort handler
- `onFilter` (function) - Filter handler
- `onRowClick` (function) - Row click handler

**Planned Features**:
- Virtual scrolling
- Column customization
- Export to Excel
- Bulk operations
- Search and filter
- Responsive design

#### SearchBar (Planned)
**Purpose**: Advanced search component
**Props**:
- `value` (string) - Search query
- `onChange` (function) - Change handler
- `onSearch` (function) - Search handler
- `placeholder` (string)
- `filters` (array) - Available filters

#### FilterPanel (Planned)
**Purpose**: Filter panel with multiple filter types
**Props**:
- `filters` (array) - Active filters
- `availableFilters` (array) - All available filters
- `onChange` (function) - Filter change handler
- `onClear` (function) - Clear filters handler

## Error Components

### ErrorBoundary
**Location**: `src/shared/components/ErrorBoundary.jsx`
**Purpose**: Catch and handle component errors
**Props**:
- `children` (ReactNode)
- `fallback` (ReactNode) - Custom fallback UI

**Usage**:
```jsx
<ErrorBoundary fallback={<ErrorFallback />}>
  <App />
</ErrorBoundary>
```

### ErrorNotification
**Location**: `src/shared/components/ErrorNotification.jsx`
**Purpose**: Display error messages to users
**Props**:
- `open` (boolean)
- `message` (string)
- `severity` (string) - 'error', 'warning', 'info', 'success'
- `onClose` (function)

**Usage**:
```jsx
<ErrorNotification
  open={showError}
  message={errorMessage}
  severity="error"
  onClose={() => setShowError(false)}
/>
```

## Form Components

### Form Field Guidelines

#### TextField
- Always use `variant="outlined"`
- Default `size="small"`
- Include `helperText` for guidance
- Use `error` and `helperText` for validation

**Example**:
```jsx
<TextField
  fullWidth
  label="رقم الهاتف"
  value={phone}
  onChange={(e) => setPhone(e.target.value)}
  error={!!phoneError}
  helperText={phoneError || "مثال: 0912345678"}
  dir="ltr"
/>
```

#### Select
- Use `variant="outlined"`
- Always include empty option for nullable fields
- Use `MenuProps` for RTL support

**Example**:
```jsx
<TextField
  select
  fullWidth
  label="نوع المعدن"
  value={metalType}
  onChange={(e) => setMetalType(e.target.value)}
>
  <MenuItem value="">اختر النوع</MenuItem>
  <MenuItem value="steel">فولاذ</MenuItem>
  <MenuItem value="aluminum">ألمنيوم</MenuItem>
</TextField>
```

#### DatePicker
- Use date inputs with proper formatting
- Support both Gregorian and Hijri calendars (future)
- Validate date ranges

**Example**:
```jsx
<TextField
  fullWidth
  type="date"
  label="تاريخ الفاتورة"
  value={invoiceDate}
  onChange={(e) => setInvoiceDate(e.target.value)}
  InputLabelProps={{ shrink: true }}
/>
```

## Navigation Components

### Tab Navigation
- Use `<Tabs>` from MUI
- Include icons for visual clarity
- Support keyboard navigation
- Show active state clearly

### Breadcrumbs (Planned)
- Show navigation path
- Clickable parent items
- Current page not clickable
- RTL support

## Loading States

### Skeleton Loaders
- Use MUI `<Skeleton>` component
- Match actual content layout
- Animate for better UX

**Example**:
```jsx
{loading ? (
  <>
    <Skeleton variant="text" width="60%" height={40} />
    <Skeleton variant="rectangular" width="100%" height={200} />
  </>
) : (
  <ActualContent />
)}
```

### Progress Indicators
- Use `<CircularProgress>` for indeterminate loading
- Use `<LinearProgress>` for progress tracking
- Always provide loading text

## Empty States

### Guidelines
- Show helpful illustration or icon
- Explain why content is empty
- Provide clear call-to-action
- Use consistent styling

**Example**:
```jsx
<Box sx={{ textAlign: 'center', py: 8 }}>
  <InventoryIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
  <Typography variant="h6" color="text.secondary" gutterBottom>
    لا توجد بيانات في المخزون
  </Typography>
  <Typography variant="body2" color="text.disabled" paragraph>
    ابدأ بإضافة دفعة جديدة من الصفائح
  </Typography>
  <Button variant="contained" startIcon={<AddIcon />}>
    إضافة دفعة
  </Button>
</Box>
```

## Styling Guidelines

### Theme Usage
- Always use theme colors: `color="primary"`, not `color="#1565c0"`
- Use spacing from theme: `sx={{ p: 2 }}` not `padding: '16px'`
- Use breakpoints: `sx={{ display: { xs: 'none', md: 'block' } }}`

### Responsive Design
- Mobile-first approach
- Test on xs, sm, md, lg, xl breakpoints
- Use `sx` prop for responsive values
- Hide/show components based on screen size

### RTL Support
- Use logical properties: `marginInlineStart` instead of `marginLeft`
- Test with both RTL and LTR
- Use `dir="ltr"` for phone numbers, codes
- Mirror icons when appropriate

## Accessibility

### Guidelines
- All interactive elements keyboard accessible
- Proper ARIA labels
- Focus indicators visible
- Color contrast ratios met (WCAG AA)
- Alt text for images

### Example
```jsx
<Button
  aria-label="إضافة عميل جديد"
  startIcon={<AddIcon />}
>
  إضافة
</Button>
```

## Component Testing

### Unit Tests
- Test component rendering
- Test user interactions
- Test prop variations
- Test error states

### Example
```javascript
describe('UnifiedFormDialog', () => {
  it('renders with title', () => {
    render(
      <UnifiedFormDialog open={true} title="Test Dialog">
        Content
      </UnifiedFormDialog>
    );
    expect(screen.getByText('Test Dialog')).toBeInTheDocument();
  });

  it('calls onClose when cancel clicked', () => {
    const onClose = vi.fn();
    render(
      <UnifiedFormDialog
        open={true}
        onClose={onClose}
        cancelText="Cancel"
      >
        Content
      </UnifiedFormDialog>
    );
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalled();
  });
});
```

## Best Practices

### Performance
- Use `React.memo()` for expensive components
- Use `useMemo()` for expensive calculations
- Use `useCallback()` for event handlers passed as props
- Avoid inline function definitions in props

### Code Organization
- One component per file
- Co-locate related components
- Export component as default
- Export types/interfaces as named exports

### Props
- Use TypeScript or PropTypes for validation
- Provide default props when appropriate
- Document all props in JSDoc
- Keep prop list manageable (<10 props)

### State Management
- Keep state as low as possible in tree
- Lift state only when necessary
- Use Zustand for shared state
- Local state for UI-only state

---

**Last Updated**: 2025-10-17
**Version**: 1.0.0
**Status**: Active Development - Phase 0
