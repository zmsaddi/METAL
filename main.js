// WORKING Electron main process
// Put directly in root as main.js

// Use eval to bypass the module system issue
const electron = eval("require('electron')");
const path = require('path');

// Now we should have the real electron module
const { app, BrowserWindow, shell, ipcMain } = electron;

let mainWindow;

function createWindow() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    show: false,
    title: 'نظام إدارة الصفائح المعدنية',
    backgroundColor: '#ffffff',
    icon: path.join(__dirname, 'public/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      webSecurity: true,
      spellcheck: false,
      preload: path.join(__dirname, 'electron-app/preload.cjs'),
    },
  });

  mainWindow.once('ready-to-show', () => {
    console.log('✅ Window ready!');
    mainWindow.show();
  });

  if (isDev) {
    console.log('📍 Loading dev server...');
    mainWindow.loadURL('http://localhost:5173').catch(err => {
      console.error('Failed to load:', err);
    });
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

console.log('🚀 Starting app...');

app.whenReady().then(() => {
  console.log('✅ Electron ready!');

  if (process.platform === 'win32') {
    app.setAppUserModelId('MetalSheetsManager');
  }

  const gotLock = app.requestSingleInstanceLock();
  if (!gotLock) {
    app.quit();
    return;
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  ipcMain.handle('app:getVersion', () => app.getVersion());
  ipcMain.handle('app:openExternal', async (_event, url) => {
    if (typeof url === 'string' && (url.startsWith('http:') || url.startsWith('https:'))) {
      await shell.openExternal(url);
      return true;
    }
    return false;
  });

  createWindow();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});