// Electron launcher script
const { spawn } = require('child_process');
const electron = require('electron');
const path = require('path');

// Get the electron executable path
const electronPath = electron;

// Launch electron with the main.cjs file
const child = spawn(electronPath, [path.join(__dirname, 'electron', 'main.cjs')], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'development'
  }
});

child.on('close', (code) => {
  process.exit(code);
});