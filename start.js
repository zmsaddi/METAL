#!/usr/bin/env node

/**
 * Universal Electron Starter - Works around module loading issues
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Find electron executable
let electronPath;

// Try different paths
const possiblePaths = [
  path.join(__dirname, 'node_modules', '.bin', 'electron.cmd'),
  path.join(__dirname, 'node_modules', '.bin', 'electron'),
  path.join(__dirname, 'node_modules', 'electron', 'dist', 'electron.exe'),
  path.join(__dirname, 'node_modules', 'electron', 'dist', 'Electron.app', 'Contents', 'MacOS', 'Electron'),
];

for (const tryPath of possiblePaths) {
  if (fs.existsSync(tryPath)) {
    electronPath = tryPath;
    break;
  }
}

if (!electronPath) {
  console.error('❌ Electron not found!');
  console.error('Please run: npm install electron --save-dev');
  process.exit(1);
}

console.log('🚀 Starting Metal Sheets Management System...');
console.log('📦 Using Electron at:', electronPath);

// Start Electron with the app
const args = ['.'];
const electronProcess = spawn(electronPath, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    ELECTRON_DISABLE_SECURITY_WARNINGS: 'true',
    NODE_ENV: 'development'
  },
  shell: true  // Use shell on Windows
});

electronProcess.on('close', (code) => {
  if (code !== null && code !== 0) {
    console.error(`❌ Electron exited with code ${code}`);
  }
  process.exit(code);
});

electronProcess.on('error', (error) => {
  console.error('❌ Failed to start Electron:', error.message);
  process.exit(1);
});