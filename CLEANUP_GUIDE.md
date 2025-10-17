# 🗑️ Database & Project Cleanup Guide

## Quick Reference

| Action | Method | Impact |
|--------|--------|--------|
| Clear browser database | Open cleanup page | Deletes all data |
| Clean build files | Run `cleanup.bat` | Removes dist folder |
| Clean dependencies | Run `cleanup.bat` | Removes node_modules |
| Full project clean | Run `cleanup.bat` | Fresh start |

---

## 📦 Method 1: Browser Database Cleanup (Recommended)

### Using the Cleanup Page

**Access the cleanup page:**
1. Start dev server: `npm run dev`
2. Open browser: `http://localhost:5173/clear-database.html`
3. Follow on-screen instructions

**Features:**
- ✅ View storage usage
- ✅ Clear database only
- ✅ Clear all data
- ✅ Visual feedback
- ✅ Safe with confirmations

### What Gets Cleared:

**Clear Database Only:**
- `metalsheets_database` (localStorage)
- `metalsheets_auto_backup` (localStorage)
- `MetalSheetsDB` (IndexedDB)
- ✅ Keeps: Session data, user preferences

**Clear All Data:**
- All database items (above)
- `metalsheets_session` (localStorage)
- `metalsheets_user` (localStorage)
- All sessionStorage items
- ❌ Removes: Everything

---

## 💻 Method 2: Browser DevTools

### Chrome/Edge DevTools

**Clear localStorage:**
1. Press `F12` → Application tab
2. Expand **Local Storage** → `http://localhost:5173`
3. Right-click → Clear
4. Or select individual keys and delete

**Clear IndexedDB:**
1. Press `F12` → Application tab
2. Expand **IndexedDB** → `MetalSheetsDB`
3. Right-click → Delete database

**Clear Everything:**
1. Press `F12` → Application tab
2. Click **Clear storage** (left sidebar)
3. Check all boxes
4. Click **Clear site data**

### Firefox DevTools

1. Press `F12` → Storage tab
2. Right-click on storage type
3. Select "Delete All"

---

## 🖥️ Method 3: Console Commands

### JavaScript Console

Open browser console (`F12` → Console) and run:

**Check storage usage:**
```javascript
const usage = await getStorageUsage();
console.log(usage);
```

**Clear database only:**
```javascript
await clearDatabase();
```

**Clear all data:**
```javascript
await clearAllData();
```

**Interactive cleanup (with confirmation):**
```javascript
await interactiveCleanup();
```

**Manual cleanup:**
```javascript
// localStorage
localStorage.removeItem('metalsheets_database');
localStorage.removeItem('metalsheets_auto_backup');
localStorage.clear(); // All localStorage

// sessionStorage
sessionStorage.clear();

// IndexedDB
indexedDB.deleteDatabase('MetalSheetsDB');
```

---

## 🛠️ Method 4: Project Cleanup Script

### Windows (cleanup.bat)

**Run the script:**
```cmd
cleanup.bat
```

**Menu options:**

1. **Clean build artifacts** - Removes `dist` folder
   ```
   dist/
   ```

2. **Clean node_modules** - Removes dependencies
   ```
   node_modules/
   ```
   ⚠️ Requires `npm install` after

3. **Full clean** - Removes both
   ```
   dist/
   node_modules/
   ```

4. **Rebuild project** - Runs `npm run build`

5. **Full clean + rebuild** - Complete reset
   - Removes dist & node_modules
   - Runs npm install
   - Runs npm run build

6. **Open database cleanup page** - Launches browser

### Manual Commands

**Clean build:**
```bash
# Windows
rmdir /s /q dist

# Linux/Mac
rm -rf dist
```

**Clean dependencies:**
```bash
# Windows
rmdir /s /q node_modules

# Linux/Mac
rm -rf node_modules
```

**Full clean:**
```bash
# Windows
rmdir /s /q dist node_modules

# Linux/Mac
rm -rf dist node_modules
```

**Rebuild:**
```bash
npm install
npm run build
```

---

## 📝 Method 5: Using Cleanup Utility (Programmatic)

### Import and Use

```javascript
import {
  clearLocalStorage,
  clearIndexedDB,
  clearSessionStorage,
  completeDataWipe,
  clearDatabaseOnly,
  getStorageUsage,
  interactiveCleanup
} from '@services/database/cleanup';

// Example 1: Clear database only
const result = await clearDatabaseOnly();
console.log(result.message);

// Example 2: Complete wipe
const result = await completeDataWipe();
console.log(result);

// Example 3: Get storage info
const usage = await getStorageUsage();
console.log(`localStorage: ${usage.localStorage.sizeMB} MB`);
console.log(`IndexedDB: ${usage.indexedDB.usageMB} MB`);

// Example 4: Interactive cleanup
await interactiveCleanup(); // Shows confirmation
await interactiveCleanup(true); // Skip confirmation
```

### Available Functions

| Function | Description | Returns |
|----------|-------------|---------|
| `clearLocalStorage()` | Clear localStorage items | `{success, cleared, message}` |
| `clearIndexedDB()` | Delete IndexedDB database | `{success, message}` |
| `clearSessionStorage()` | Clear sessionStorage | `{success, cleared, message}` |
| `clearDatabaseOnly()` | Clear DB, keep session | `{success, message}` |
| `completeDataWipe()` | Clear everything | `{success, results, message}` |
| `getStorageUsage()` | Get storage statistics | `{localStorage, sessionStorage, indexedDB}` |
| `interactiveCleanup(skip)` | Cleanup with confirmation | `{success, usageBefore, usageAfter}` |

---

## ⚠️ Important Notes

### Before Clearing Database:

1. **Export your data** (if you want to keep it)
   - Settings → Import/Export → Export to JSON
   - Save the JSON file to your computer

2. **Check what will be deleted**
   - Use the cleanup page to view storage info
   - Or run `getStorageUsage()` in console

3. **Close other tabs**
   - IndexedDB deletion may be blocked if database is open in other tabs

### After Clearing Database:

1. **Refresh the application**
   - Press `Ctrl + Shift + R` (hard refresh)
   - Or close and reopen browser

2. **Fresh database will be created**
   - Default data will be inserted
   - Default admin user will be created
   - Start with clean slate

3. **Import data (if needed)**
   - Settings → Import/Export → Import from JSON
   - Select your previously exported file

---

## 🔍 Verification

### Check if database is cleared:

**Method 1: DevTools**
1. F12 → Application tab
2. Check Local Storage → should be empty
3. Check IndexedDB → should not have MetalSheetsDB

**Method 2: Console**
```javascript
// Check localStorage
console.log(localStorage.getItem('metalsheets_database')); // should be null

// Check IndexedDB
const dbs = await indexedDB.databases();
console.log(dbs); // should not include MetalSheetsDB
```

**Method 3: Cleanup page**
- Refresh the storage info
- All values should be 0

---

## 🚨 Troubleshooting

### "IndexedDB deletion blocked"

**Cause:** Database is open in another tab

**Solution:**
1. Close all other tabs with the application
2. Try deletion again
3. If still blocked, close ALL browser tabs and try again

### "QuotaExceededError" after cleanup

**Cause:** Browser storage permissions issue

**Solution:**
1. Clear browser cache completely
2. Check browser storage settings
3. Try in Incognito/Private mode
4. Restart browser

### Cleanup page not loading

**Cause:** Dev server not running

**Solution:**
```bash
npm run dev
```
Then navigate to `http://localhost:5173/clear-database.html`

### Changes not reflecting

**Cause:** Browser cache

**Solution:**
1. Hard refresh: `Ctrl + Shift + R`
2. Clear browser cache
3. Close and reopen browser

---

## 📊 Storage Limits Reference

### Before Cleanup (localStorage)
- Limit: ~5-10 MB
- Warning at: 4.5 MB
- Error at: ~5 MB

### After Cleanup (IndexedDB)
- Limit: 500+ MB
- Warning at: 400 MB
- Error at: Browser-dependent

### Browser Storage Quotas

| Browser | Default Quota |
|---------|--------------|
| Chrome/Edge | ~60% of disk space |
| Firefox | Up to 2 GB |
| Safari | Up to 1 GB |
| Mobile | Usually 50-500 MB |

---

## 🎯 Common Scenarios

### Scenario 1: Testing fresh install
```bash
1. Export data (if needed)
2. Run cleanup.bat → Option 6 (Open DB cleanup page)
3. Click "Clear All Data"
4. Refresh application
5. Test with clean database
```

### Scenario 2: Database corrupted
```bash
1. Export data (if possible)
2. Open console: await clearDatabase()
3. Refresh: Ctrl + Shift + R
4. Import data from backup
```

### Scenario 3: Development reset
```bash
1. Run cleanup.bat → Option 5 (Full clean + rebuild)
2. Open browser
3. Clear site data (F12 → Application → Clear storage)
4. Restart dev server
```

### Scenario 4: QuotaExceeded error
```bash
1. Check storage: getStorageUsage()
2. Export important data
3. Clear database: await clearDatabase()
4. Verify IndexedDB migration occurred
5. Check new quota: getStorageUsage()
```

### Scenario 5: Before production deployment
```bash
1. Full project clean: cleanup.bat → Option 3
2. Fresh install: npm install
3. Production build: npm run build
4. Test build in browser
5. Clear browser data between tests
```

---

## 📚 Related Files

### Cleanup utilities:
- `src/services/database/cleanup.js` - Cleanup functions
- `public/clear-database.html` - Visual cleanup page
- `cleanup.bat` - Windows cleanup script
- `CLEANUP_GUIDE.md` - This guide

### Database files:
- `src/services/database/core.js` - Database core
- `src/services/storage/indexedDBStorage.js` - IndexedDB wrapper

---

## 🔐 Security Note

**Database cleanup does NOT affect:**
- Source code files
- Project configuration
- Git repository
- Node modules (unless explicitly cleaned)
- Exported JSON backups

**Database cleanup DOES affect:**
- All application data
- User sessions
- Cached data
- Stored credentials

**Always export important data before cleanup!**

---

## ✅ Cleanup Checklist

Before cleanup:
- [ ] Export data to JSON (if needed)
- [ ] Close other browser tabs
- [ ] Save any unsaved work
- [ ] Understand what will be deleted

During cleanup:
- [ ] Choose appropriate cleanup method
- [ ] Follow confirmation prompts
- [ ] Wait for completion message

After cleanup:
- [ ] Hard refresh browser (Ctrl + Shift + R)
- [ ] Verify database is empty
- [ ] Test application loads correctly
- [ ] Import data (if needed)
- [ ] Verify all features work

---

## 📞 Support

If cleanup fails or causes issues:

1. Check browser console for errors
2. Try alternative cleanup method
3. Clear browser cache completely
4. Restart browser
5. Export/import data as workaround

---

**Last Updated:** October 16, 2025
**Version:** 2.0 (with IndexedDB support)
