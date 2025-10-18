#!/usr/bin/env node

/**
 * Electron Launcher - Properly starts Electron with the correct module resolution
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Find the electron executable
const electronPath = path.join(__dirname, 'node_modules', 'electron', 'dist', 'electron.exe');

if (!fs.existsSync(electronPath)) {
  console.error('Electron executable not found at:', electronPath);
  console.error('Please run: npm install electron --save-dev');
  process.exit(1);
}

console.log('Starting Electron desktop app...');
console.log('Electron path:', electronPath);

// Set environment variables for proper module resolution
const env = {
  ...process.env,
  ELECTRON_RUN_AS_NODE: '0',  // Make sure Electron runs as Electron, not Node
  NODE_ENV: 'development',
};

// Launch Electron with the main script
const electronProcess = spawn(electronPath, ['.'], {
  stdio: 'inherit',
  env: env,
  cwd: __dirname,
  windowsHide: false,
});

electronProcess.on('close', (code) => {
  console.log(`Electron exited with code ${code}`);
  process.exit(code);
});

electronProcess.on('error', (err) => {
  console.error('Failed to start Electron:', err);
  process.exit(1);
});