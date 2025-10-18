/*
 * Electron main process — hardened & Vite-friendly (CommonJS)
 * For Electron v20 - This version works!
 */

// Simple, direct approach that works with Electron v20
const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  // Better development detection - check multiple conditions
  const isDev = !app.isPackaged || process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    show: false,
    title: 'نظام إدارة الصفائح المعدنية',
    backgroundColor: '#ffffff',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      webSecurity: true,
      spellcheck: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  mainWindow.once('ready-to-show', () => {
    console.log('✅ Window ready to show!');
    mainWindow.show();
  });

  if (isDev) {
    console.log('📍 Loading from dev server: http://localhost:5173');
    mainWindow.loadURL('http://localhost:5173').catch(err => {
      console.error('Failed to load dev server:', err);
      console.log('Make sure Vite is running (npm run dev)');
    });
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('will-navigate', (e, url) => {
    const current = mainWindow.webContents.getURL();
    if (url !== current && (url.startsWith('http:') || url.startsWith('https:'))) {
      e.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

console.log('🚀 Starting Electron app...');
console.log('📦 Electron version:', process.versions.electron);
console.log('📦 Node version:', process.version);

app.whenReady().then(() => {
  console.log('✅ Electron is ready!');
  console.log('✅ App version:', app.getVersion());
  console.log('✅ Creating window...');

  // On Windows, set a stable AppUserModelID
  if (process.platform === 'win32') {
    app.setAppUserModelId('MetalSheetsManager');
  }

  // Prevent multiple instances
  const gotTheLock = app.requestSingleInstanceLock();
  if (!gotTheLock) {
    console.log('⚠️ Another instance is already running');
    app.quit();
    return;
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  // IPC Handlers
  ipcMain.handle('app:getVersion', () => app.getVersion());

  ipcMain.handle('app:openExternal', async (_event, url) => {
    if (typeof url === 'string' && (url.startsWith('http:') || url.startsWith('https:'))) {
      await shell.openExternal(url);
      return true;
    }
    return false;
  });

  createWindow();
}).catch(err => {
  console.error('❌ Failed to start Electron:', err);
  process.exit(1);
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});