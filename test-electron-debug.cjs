console.log('Starting Electron debug test...');
console.log('__dirname:', __dirname);
console.log('process.versions:', process.versions);

try {
  const electronPath = require('electron');
  console.log('require("electron") returned:', electronPath);
  console.log('Type:', typeof electronPath);

  // Try to load electron differently
  if (typeof electronPath === 'string') {
    console.log('Electron returned a path, not the module.');
    console.log('This means we are NOT running inside Electron renderer.');
  }
} catch (e) {
  console.error('Error loading electron:', e);
}

// Check if we're in Electron environment
if (typeof process !== 'undefined' && process.versions && process.versions.electron) {
  console.log('✓ We ARE in Electron environment');
  console.log('Electron version:', process.versions.electron);

  // Now try to load electron module
  const { app } = require('electron');
  if (app) {
    console.log('✓ Electron app module loaded successfully!');
  }
} else {
  console.log('✗ We are NOT in Electron environment');
  console.log('This file must be run with: npx electron test-electron-debug.cjs');
}