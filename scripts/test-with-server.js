#!/usr/bin/env node

/**
 * Test script that starts the API Gateway and then runs tests
 */

const { spawn } = require('child_process');
const axios = require('axios');

const API_URL = 'http://localhost:3000';
const MAX_WAIT_TIME = 30000; // 30 seconds

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkServerRunning() {
  try {
    await axios.get(`${API_URL}/health`, { timeout: 2000 });
    return true;
  } catch (error) {
    return false;
  }
}

async function waitForServer() {
  log('\n⏳ Waiting for API Gateway to start...', 'cyan');
  const startTime = Date.now();
  
  while (Date.now() - startTime < MAX_WAIT_TIME) {
    if (await checkServerRunning()) {
      log('   ✅ API Gateway is ready!', 'green');
      return true;
    }
    process.stdout.write('.');
    await sleep(1000);
  }
  
  return false;
}

async function main() {
  log('\n🚀 Starting API Gateway for testing...', 'cyan');
  
  // Check if already running
  if (await checkServerRunning()) {
    log('   ✅ API Gateway is already running', 'green');
    log('\n🧪 Running tests...', 'cyan');
    const testProcess = spawn('node', ['scripts/test-backend.js'], {
      stdio: 'inherit',
      cwd: process.cwd(),
    });
    testProcess.on('exit', (code) => {
      process.exit(code);
    });
    return;
  }
  
  // Start API Gateway
  log('   Starting server...', 'blue');
  const serverProcess = spawn('pnpm', ['--filter', '@nexus/api-gateway', 'dev'], {
    stdio: 'pipe',
    cwd: process.cwd(),
  });
  
  let serverOutput = '';
  serverProcess.stdout.on('data', (data) => {
    const output = data.toString();
    serverOutput += output;
    // Look for server ready message
    if (output.includes('API Gateway running') || output.includes('listening')) {
      log('   Server started!', 'green');
    }
  });
  
  serverProcess.stderr.on('data', (data) => {
    const output = data.toString();
    // Only show errors, not warnings
    if (output.includes('Error') || output.includes('error')) {
      process.stderr.write(data);
    }
  });
  
  // Wait for server to be ready
  const isReady = await waitForServer();
  
  if (!isReady) {
    log('\n❌ Server did not start in time', 'red');
    serverProcess.kill();
    process.exit(1);
  }
  
  // Run tests
  log('\n🧪 Running backend tests...', 'cyan');
  const testProcess = spawn('node', ['scripts/test-backend.js'], {
    stdio: 'inherit',
    cwd: process.cwd(),
  });
  
  testProcess.on('exit', (code) => {
    log('\n🛑 Stopping API Gateway...', 'cyan');
    serverProcess.kill();
    process.exit(code);
  });
  
  // Handle Ctrl+C
  process.on('SIGINT', () => {
    log('\n\n🛑 Stopping servers...', 'yellow');
    serverProcess.kill();
    testProcess.kill();
    process.exit(0);
  });
}

main().catch((error) => {
  log(`\n❌ Fatal error: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
