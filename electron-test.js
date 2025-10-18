// Test script to debug Electron module loading issue
console.log('=== Electron Module Loading Debug ===');
console.log('Node version:', process.version);
console.log('Electron version:', process.versions?.electron || 'Not in Electron');

// Check module paths
console.log('\nModule paths:', module.paths);

// Try to require electron
try {
  const electronModule = require('electron');
  console.log('\nrequire("electron") returned:', typeof electronModule);

  if (typeof electronModule === 'string') {
    console.log('Path returned:', electronModule);
  } else if (typeof electronModule === 'object') {
    console.log('Object keys:', Object.keys(electronModule));
    console.log('Has app?', !!electronModule.app);
  }
} catch (e) {
  console.error('\nFailed to require electron:', e.message);
}

// Check for electron in the global scope
if (typeof electron !== 'undefined') {
  console.log('\nGlobal electron exists!');
}

// Try importing from specific paths
const path = require('path');
const fs = require('fs');

const electronPath = path.join(__dirname, 'node_modules', 'electron');
console.log('\nElectron package path exists?', fs.existsSync(electronPath));

// Check what electron's package.json says
try {
  const electronPkg = require(path.join(electronPath, 'package.json'));
  console.log('Electron package version:', electronPkg.version);
  console.log('Electron main:', electronPkg.main);
} catch (e) {
  console.error('Cannot read electron package.json');
}