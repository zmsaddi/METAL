// Test electron module loading
console.log('Testing electron module loading...');

const electronModule = require('electron');
console.log('Electron module:', electronModule);
console.log('Type:', typeof electronModule);
console.log('Keys:', Object.keys(electronModule || {}));

if (electronModule && electronModule.app) {
  console.log('✓ Electron app is available');
} else {
  console.log('✗ Electron app is NOT available');
  console.log('Checking node_modules electron path...');
  const fs = require('fs');
  const path = require('path');
  const electronPath = path.join(__dirname, 'node_modules', 'electron');
  console.log('Electron path exists?', fs.existsSync(electronPath));
}