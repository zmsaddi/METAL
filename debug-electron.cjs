// Debug script to understand the Electron loading issue
console.log('=== Debugging Electron Module Loading ===');
console.log('Running in Electron?', !!process.versions.electron);

// Try to load electron
const electronResult = require('electron');
console.log('\nrequire("electron") returned:', electronResult);
console.log('Type:', typeof electronResult);

if (typeof electronResult === 'string') {
  console.log('Path returned:', electronResult);

  // This is the problem - electron module returns path
  // But when running INSIDE Electron, there should be a preloaded electron module

  // Let's check the require.cache
  console.log('\nChecking require.cache for electron:');
  Object.keys(require.cache).forEach(key => {
    if (key.includes('electron')) {
      console.log('  -', key);
    }
  });

  // Check module.paths
  console.log('\nModule paths:');
  module.paths.forEach(p => console.log('  -', p));
}