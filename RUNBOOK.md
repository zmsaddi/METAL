# RUNBOOK - Metal Sheets Management System

## Table of Contents

1. [System Overview](#system-overview)
2. [Startup Procedures](#startup-procedures)
3. [Shutdown Procedures](#shutdown-procedures)
4. [Monitoring](#monitoring)
5. [Common Operations](#common-operations)
6. [Troubleshooting](#troubleshooting)
7. [Emergency Procedures](#emergency-procedures)
8. [Maintenance](#maintenance)

---

## System Overview

### Architecture
- **Frontend**: React 18.3 with Material-UI
- **Desktop**: Electron 28.3.3
- **Database**: IndexedDB with Dexie.js
- **Build Tool**: Vite 7.1
- **Testing**: Vitest 3.2

### Key Directories
```
d:/MY-main/MY-main/
├── src/               # Source code
├── dist/              # Built application
├── electron-app/      # Electron main process
├── node_modules/      # Dependencies
├── reports/           # Generated reports
└── docs/             # Documentation
```

### Environment Variables
```bash
NODE_ENV=production|development|test
VITE_API_URL=<api_endpoint>
VITE_ENCRYPTION_KEY=<encryption_key>
```

---

## Startup Procedures

### Development Mode

1. **Start Vite Dev Server**:
```bash
npm run dev
# Starts on http://localhost:5173
```

2. **Start Electron (separate terminal)**:
```bash
npm run electron
# Opens Electron window with hot reload
```

### Production Mode

1. **Build Application**:
```bash
npm run build
```

2. **Start Production Build**:
```bash
npm run preview
```

3. **Start Electron Production**:
```bash
npm run start
```

### Health Checks

After startup, verify:
- [ ] Application loads without console errors
- [ ] Database connection successful
- [ ] All tabs/features accessible
- [ ] Print functionality works
- [ ] Data encryption active

---

## Shutdown Procedures

### Graceful Shutdown

1. Save all pending changes
2. Close all open dialogs
3. Exit via File → Quit or Ctrl+Q
4. Confirm data saved message

### Force Shutdown (Emergency)

Windows:
```bash
taskkill /F /IM "Metal Sheets Management.exe"
```

macOS/Linux:
```bash
pkill -f "Metal Sheets Management"
```

---

## Monitoring

### Application Logs

**Location**:
- Windows: `%APPDATA%/metal-sheets-management/logs/`
- macOS: `~/Library/Logs/metal-sheets-management/`
- Linux: `~/.config/metal-sheets-management/logs/`

**Log Files**:
- `main.log` - Main process logs
- `renderer.log` - Renderer process logs
- `error.log` - Error logs only

### Performance Monitoring

1. **Memory Usage**:
```javascript
// In DevTools Console
console.log(performance.memory);
```

2. **Database Size**:
```javascript
// Check IndexedDB size
navigator.storage.estimate().then(console.log);
```

3. **React Performance**:
- Install React DevTools
- Use Profiler tab

### Key Metrics to Monitor

| Metric | Normal Range | Alert Threshold |
|--------|-------------|-----------------|
| Memory Usage | < 500MB | > 1GB |
| CPU Usage | < 30% | > 80% |
| DB Size | < 100MB | > 500MB |
| Startup Time | < 5s | > 15s |
| Response Time | < 100ms | > 1000ms |

---

## Common Operations

### Database Operations

#### Backup Database
```javascript
// In DevTools Console
const backup = await window.databaseService.backup();
const blob = new Blob([backup], {type: 'application/json'});
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `backup-${Date.now()}.json`;
a.click();
```

#### Restore Database
```javascript
// Upload backup file first
const file = document.getElementById('file-input').files[0];
const text = await file.text();
await window.databaseService.restore(JSON.parse(text));
```

#### Clear Database (DANGEROUS)
```javascript
if (confirm('Delete all data?')) {
  await window.databaseService.clearAll();
  location.reload();
}
```

### User Management

#### Reset Admin Password
```javascript
await window.userService.resetAdminPassword();
// New password: admin123
```

#### Create New User
```javascript
await window.userService.create({
  username: 'newuser',
  password: 'password123',
  role: 'user'
});
```

### Cache Operations

#### Clear Application Cache
```bash
# Windows
rd /s /q "%APPDATA%\metal-sheets-management\Cache"

# macOS/Linux
rm -rf ~/.config/metal-sheets-management/Cache
```

#### Clear Browser Cache
```javascript
// In DevTools Console
await caches.keys().then(names =>
  Promise.all(names.map(name => caches.delete(name)))
);
```

---

## Troubleshooting

### Common Issues

#### 1. Application Won't Start

**Symptoms**: Nothing happens when launching app

**Solutions**:
```bash
# 1. Check if process is already running
tasklist | findstr "Metal Sheets"

# 2. Kill existing processes
taskkill /F /IM "Metal Sheets Management.exe"

# 3. Clear app data
rd /s /q "%APPDATA%\metal-sheets-management"

# 4. Reinstall
npm run electron:build
```

#### 2. Database Errors

**Symptoms**: "Database connection failed"

**Solutions**:
```javascript
// 1. Check IndexedDB
indexedDB.databases().then(console.log);

// 2. Delete corrupted database
indexedDB.deleteDatabase('MetalSheetsDB');

// 3. Reinitialize
location.reload();
```

#### 3. Printing Not Working

**Symptoms**: Print dialog doesn't appear

**Solutions**:
```bash
# 1. Check print service
net start spooler

# 2. Clear print queue
net stop spooler
del %systemroot%\System32\spool\printers\* /Q
net start spooler

# 3. Test print
npm run electron -- --enable-print-preview
```

#### 4. Slow Performance

**Symptoms**: App is sluggish, high CPU usage

**Solutions**:
```javascript
// 1. Check memory leaks
chrome://inspect/#devices

// 2. Clear large datasets
await window.databaseService.cleanup();

// 3. Optimize queries
await window.databaseService.reindex();

// 4. Reduce batch size
localStorage.setItem('batchSize', '50');
```

#### 5. Data Not Saving

**Symptoms**: Changes lost after refresh

**Solutions**:
```javascript
// 1. Check storage quota
navigator.storage.estimate().then(console.log);

// 2. Force save
await window.databaseService.flush();

// 3. Check encryption
console.log(window.encryptionService.status());
```

### Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| E001 | Database initialization failed | Clear IndexedDB |
| E002 | Encryption key missing | Check .env file |
| E003 | Storage quota exceeded | Clear old data |
| E004 | Network error | Check connectivity |
| E005 | Invalid license | Contact support |

---

## Emergency Procedures

### Data Recovery

1. **From Backup**:
```bash
# Locate backup files
dir "%APPDATA%\metal-sheets-management\backups" /od

# Restore most recent
copy backup.json restore.json
```

2. **From Browser Storage**:
```javascript
// Export all IndexedDB data
const db = await window.databaseService.db;
const data = {};
for (const table of db.tables) {
  data[table.name] = await table.toArray();
}
console.log(JSON.stringify(data));
```

### Emergency Contacts

- **Technical Support**: support@metalsheets.com
- **Emergency Hotline**: +1-xxx-xxx-xxxx
- **Slack Channel**: #metal-sheets-emergency

### Rollback Procedure

1. **Stop application**
2. **Backup current data**:
```bash
xcopy "%APPDATA%\metal-sheets-management" "C:\backup\current" /E /I
```

3. **Uninstall current version**:
```bash
"C:\Program Files\Metal Sheets Management\Uninstall.exe"
```

4. **Install previous version**:
```bash
"\\server\releases\previous\setup.exe"
```

5. **Restore data if needed**:
```bash
xcopy "C:\backup\current" "%APPDATA%\metal-sheets-management" /E /I /Y
```

---

## Maintenance

### Daily Tasks

- [ ] Check application logs for errors
- [ ] Verify backup completed
- [ ] Monitor disk space
- [ ] Check memory usage

### Weekly Tasks

- [ ] Run database optimization
- [ ] Clear old log files
- [ ] Update security patches
- [ ] Review error reports

### Monthly Tasks

- [ ] Full system backup
- [ ] Performance analysis
- [ ] Security audit
- [ ] Update documentation

### Database Maintenance

```javascript
// Weekly optimization
async function optimizeDatabase() {
  // 1. Remove old deleted records
  await db.cleanupDeleted();

  // 2. Rebuild indexes
  await db.reindex();

  // 3. Compact storage
  await db.compact();

  // 4. Update statistics
  await db.updateStats();

  console.log('Database optimized');
}
```

### Log Rotation

```bash
# Windows batch script
@echo off
set LOGDIR=%APPDATA%\metal-sheets-management\logs
forfiles /P "%LOGDIR%" /M *.log /D -30 /C "cmd /c del @file"
```

### Update Procedure

1. **Backup current installation**:
```bash
xcopy "C:\Program Files\Metal Sheets Management" "C:\backup\app" /E /I
```

2. **Download update**:
```bash
curl -O https://updates.metalsheets.com/latest/setup.exe
```

3. **Verify checksum**:
```bash
certutil -hashfile setup.exe SHA256
```

4. **Install update**:
```bash
setup.exe /silent /backup
```

5. **Verify installation**:
```bash
"C:\Program Files\Metal Sheets Management\Metal Sheets Management.exe" --version
```

---

## Appendices

### A. Configuration Files

**electron-app/config.json**:
```json
{
  "window": {
    "width": 1200,
    "height": 800,
    "minWidth": 1000,
    "minHeight": 700
  },
  "security": {
    "sandbox": true,
    "contextIsolation": true,
    "nodeIntegration": false
  }
}
```

### B. Environment Setup

**Development .env**:
```
NODE_ENV=development
VITE_API_URL=http://localhost:3000
VITE_ENCRYPTION_KEY=dev-key-do-not-use-in-production
VITE_DEBUG=true
```

**Production .env**:
```
NODE_ENV=production
VITE_API_URL=https://api.metalsheets.com
VITE_ENCRYPTION_KEY=${SECURE_KEY}
VITE_DEBUG=false
```

### C. Useful Scripts

**cleanup.bat**:
```batch
@echo off
echo Cleaning Metal Sheets Management System...
taskkill /F /IM "Metal Sheets Management.exe" 2>nul
timeout /t 2
rd /s /q "%APPDATA%\metal-sheets-management\Cache"
rd /s /q "%APPDATA%\metal-sheets-management\GPUCache"
del /q "%APPDATA%\metal-sheets-management\logs\*.log"
echo Cleanup complete!
```

**health-check.js**:
```javascript
async function healthCheck() {
  const checks = {
    database: false,
    encryption: false,
    storage: false,
    memory: false
  };

  // Database check
  try {
    await db.users.count();
    checks.database = true;
  } catch (e) {}

  // Encryption check
  checks.encryption = window.crypto && window.crypto.subtle;

  // Storage check
  const estimate = await navigator.storage.estimate();
  checks.storage = estimate.usage < estimate.quota * 0.9;

  // Memory check
  checks.memory = performance.memory.usedJSHeapSize < 500000000;

  return checks;
}
```

---

**Last Updated**: October 18, 2025
**Version**: 1.0.0
**Maintained By**: DevOps Team