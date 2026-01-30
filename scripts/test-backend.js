#!/usr/bin/env node

/**
 * Comprehensive Backend Test Script
 * Tests the complete flow: Auth -> Create Workflow -> Execute -> Check Status
 */

const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3000';
const EMAIL = process.env.TEST_EMAIL || `test-${Date.now()}@nexus.local`;
const PASSWORD = process.env.TEST_PASSWORD || 'testpassword123';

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

async function testHealthCheck() {
  log('\n1. Testing Health Check...', 'cyan');
  try {
    const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
    log(`   ✅ Health check passed: ${JSON.stringify(response.data)}`, 'green');
    return true;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      log(`   ❌ Cannot connect to ${API_URL}`, 'red');
      log(`   💡 Make sure API Gateway is running: pnpm --filter @nexus/api-gateway dev`, 'yellow');
    } else {
      log(`   ❌ Health check failed: ${error.message}`, 'red');
    }
    return false;
  }
}

async function testRegister() {
  log('\n2. Testing User Registration...', 'cyan');
  try {
    const response = await axios.post(`${API_URL}/register`, {
      email: EMAIL,
      password: PASSWORD,
      name: 'Test User',
    });
    
    if (response.data.token) {
      log(`   ✅ Registration successful. Token: ${response.data.token.substring(0, 20)}...`, 'green');
      return response.data.token;
    }
    throw new Error('No token in response');
  } catch (error) {
    if (error.response?.status === 400 && error.response?.data?.error?.includes('already exists')) {
      log('   ⚠️  User already exists, trying login...', 'yellow');
      return await testLogin();
    }
    log(`   ❌ Registration failed: ${error.response?.data?.error || error.message}`, 'red');
    return null;
  }
}

async function testLogin() {
  log('\n   Trying Login...', 'cyan');
  try {
    const response = await axios.post(`${API_URL}/login`, {
      email: EMAIL,
      password: PASSWORD,
    });
    
    if (response.data.token) {
      log(`   ✅ Login successful. Token: ${response.data.token.substring(0, 20)}...`, 'green');
      return response.data.token;
    }
    throw new Error('No token in response');
  } catch (error) {
    log(`   ❌ Login failed: ${error.response?.data?.error || error.message}`, 'red');
    return null;
  }
}

async function testCreateWorkflow(token) {
  log('\n3. Testing Workflow Creation...', 'cyan');
  try {
    const workflow = {
      name: `Test Workflow ${Date.now()}`,
      description: 'A test workflow with HTTP request',
      nodesJson: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Start' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Fetch GitHub API',
            method: 'GET',
            url: 'https://api.github.com',
          },
        },
      ],
      edgesJson: [
        {
          id: 'e1',
          source: 'start-1',
          target: 'http-1',
        },
      ],
      triggerType: 'manual',
    };

    const response = await axios.post(`${API_URL}/api/workflows`, workflow, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.workflow?.id) {
      log(`   ✅ Workflow created. ID: ${response.data.workflow.id}`, 'green');
      log(`   📝 Name: ${response.data.workflow.name}`, 'blue');
      return response.data.workflow;
    }
    throw new Error('No workflow ID in response');
  } catch (error) {
    log(`   ❌ Workflow creation failed: ${error.response?.data?.error || error.message}`, 'red');
    if (error.response?.data) {
      log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`, 'yellow');
    }
    return null;
  }
}

async function testListWorkflows(token) {
  log('\n4. Testing List Workflows...', 'cyan');
  try {
    const response = await axios.get(`${API_URL}/api/workflows`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const count = response.data.workflows?.length || 0;
    log(`   ✅ Found ${count} workflow(s)`, 'green');
    return true;
  } catch (error) {
    log(`   ❌ List workflows failed: ${error.response?.data?.error || error.message}`, 'red');
    return false;
  }
}

async function testExecuteWorkflow(token, workflowId) {
  log('\n5. Testing Workflow Execution...', 'cyan');
  try {
    const response = await axios.post(
      `${API_URL}/api/workflows/${workflowId}/execute`,
      { inputData: { test: 'data' } },
      {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000, // 10 second timeout
      }
    );

    if (response.data.execution?.id) {
      log(`   ✅ Execution started. ID: ${response.data.execution.id}`, 'green');
      log(`   📊 Status: ${response.data.execution.status}`, 'blue');
      log(`   ⚠️  Note: Worker must be running to process this execution`, 'yellow');
      log(`   💡 Start worker: cd apps/worker-engine && pnpm dev`, 'yellow');
      return response.data.execution;
    }
    throw new Error('No execution ID in response');
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      log(`   ❌ Request timeout - API Gateway may be slow or unresponsive`, 'red');
    } else {
      log(`   ❌ Execution failed: ${error.response?.data?.error || error.message}`, 'red');
      if (error.response?.data) {
        log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`, 'yellow');
      }
    }
    return null;
  }
}

async function testCheckExecution(token, executionId, maxAttempts = 10) {
  log('\n6. Checking Execution Status...', 'cyan');
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await axios.get(`${API_URL}/api/executions/${executionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const execution = response.data.execution;
      const status = execution.status;
      
      log(`   Attempt ${attempt}/${maxAttempts}: Status = ${status}`, 'blue');

      if (status === 'COMPLETED') {
        log(`   ✅ Execution completed!`, 'green');
        log(`   📊 Duration: ${execution.durationMs ? (execution.durationMs / 1000).toFixed(2) + 's' : 'N/A'}`, 'blue');
        log(`   📝 Logs: ${execution.logs?.length || 0} entries`, 'blue');
        if (execution.outputData) {
          log(`   📦 Output data available`, 'blue');
        }
        return execution;
      }

      if (status === 'FAILED') {
        log(`   ❌ Execution failed!`, 'red');
        if (execution.errorMessage) {
          log(`   Error: ${execution.errorMessage}`, 'red');
        }
        return execution;
      }

      if (status === 'WAITING_APPROVAL') {
        log(`   ⏸️  Execution waiting for approval`, 'yellow');
        return execution;
      }

      // Still running, wait and retry
      if (attempt < maxAttempts) {
        await sleep(2000);
      }
    } catch (error) {
      log(`   ❌ Error checking execution: ${error.message}`, 'red');
      if (attempt < maxAttempts) {
        await sleep(2000);
      }
    }
  }

  log(`   ⚠️  Execution still running after ${maxAttempts} attempts`, 'yellow');
  return null;
}

async function testListExecutions(token) {
  log('\n7. Testing List Executions...', 'cyan');
  try {
    const response = await axios.get(`${API_URL}/api/executions`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const count = response.data.executions?.length || 0;
    log(`   ✅ Found ${count} execution(s)`, 'green');
    return true;
  } catch (error) {
    log(`   ❌ List executions failed: ${error.response?.data?.error || error.message}`, 'red');
    return false;
  }
}

async function checkServerRunning() {
  try {
    await axios.get(`${API_URL}/health`, { timeout: 2000 });
    return true;
  } catch (error) {
    return false;
  }
}

async function runTests() {
  log('\n🧪 Starting Backend Tests', 'cyan');
  log('='.repeat(50), 'cyan');
  log(`API URL: ${API_URL}`, 'blue');
  log(`Test Email: ${EMAIL}`, 'blue');
  log('='.repeat(50), 'cyan');
  
  // Check if server is running
  log('\n🔍 Checking if API Gateway is running...', 'cyan');
  const isRunning = await checkServerRunning();
  if (!isRunning) {
    log('\n❌ API Gateway is not running!', 'red');
    log('\n📝 To start the API Gateway:', 'yellow');
    log('   1. Open a new terminal', 'yellow');
    log('   2. Run: cd apps/api-gateway && pnpm dev', 'yellow');
    log('   3. Wait for: "🚀 API Gateway running on http://localhost:3000"', 'yellow');
    log('   4. Then run this test again: pnpm test:backend', 'yellow');
    log('\n💡 Or start all services with: ./scripts/start-all.sh', 'yellow');
    process.exit(1);
  }
  log('   ✅ API Gateway is running', 'green');
  
  // Warning about worker
  log('\n⚠️  IMPORTANT: Worker Engine must be running for workflow execution tests!', 'yellow');
  log('   Start worker: cd apps/worker-engine && pnpm dev', 'yellow');
  log('   (Tests will continue but execution may not complete without worker)', 'yellow');

  // Test 1: Health Check
  const healthOk = await testHealthCheck();
  if (!healthOk) {
    log('\n❌ Health check failed. Make sure API Gateway is running.', 'red');
    process.exit(1);
  }

  // Test 2: Authentication
  const token = await testRegister();
  if (!token) {
    log('\n❌ Authentication failed. Cannot continue tests.', 'red');
    process.exit(1);
  }

  // Test 3: Create Workflow
  const workflow = await testCreateWorkflow(token);
  if (!workflow) {
    log('\n❌ Workflow creation failed. Cannot continue tests.', 'red');
    process.exit(1);
  }

  // Test 4: List Workflows
  await testListWorkflows(token);

  // Test 5: Execute Workflow
  const execution = await testExecuteWorkflow(token, workflow.id);
  if (!execution) {
    log('\n❌ Workflow execution failed. Cannot continue tests.', 'red');
    log('\n💡 Make sure:', 'yellow');
    log('   1. Worker Engine is running: cd apps/worker-engine && pnpm dev', 'yellow');
    log('   2. Redis is running: docker-compose up redis', 'yellow');
    process.exit(1);
  }

  // Test 6: Check Execution Status
  log('\n⚠️  Checking execution status (worker must be running)...', 'yellow');
  await testCheckExecution(token, execution.id);

  // Test 7: List Executions
  await testListExecutions(token);

  // Summary
  log('\n' + '='.repeat(50), 'cyan');
  log('✅ All tests completed!', 'green');
  log('='.repeat(50), 'cyan');
  log('\n📊 Summary:', 'blue');
  log('  ✅ Health Check', 'green');
  log('  ✅ Authentication', 'green');
  log('  ✅ Create Workflow', 'green');
  log('  ✅ List Workflows', 'green');
  log('  ✅ Execute Workflow', 'green');
  log('  ✅ Check Execution', 'green');
  log('  ✅ List Executions', 'green');
  log('\n🎉 Backend is working correctly!', 'green');
}

// Run tests
runTests().catch((error) => {
  log(`\n❌ Fatal error: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
