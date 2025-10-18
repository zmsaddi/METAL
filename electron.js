// Custom electron module loader
// This file tricks the require system to load electron properly

// When running in Electron, the APIs are available as a native binding
// not through the npm package which just exports the executable path

if (process.versions && process.versions.electron) {
  // We are in Electron runtime
  // The electron APIs are available as native bindings

  // Try to access the native electron binding
  try {
    // This is how Electron actually exposes its APIs internally
    const binding = process._linkedBinding || process.binding;

    // Try to get electron modules from native bindings
    const electronBinding = binding('electron');
    module.exports = electronBinding;
  } catch (e) {
    // Fallback: create proxy that loads on first access
    module.exports = new Proxy({}, {
      get(target, prop) {
        // Dynamically load electron module
        const electron = process.mainModule.require('electron');
        return electron[prop];
      }
    });
  }
} else {
  // Not in Electron, export path as usual
  module.exports = require('./node_modules/electron');
}