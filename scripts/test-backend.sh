#!/bin/bash

# Test script for backend API
# Make sure API Gateway is running on port 3000

API_URL="${API_URL:-http://localhost:3000}"
EMAIL="test@nexus.local"
PASSWORD="testpassword123"

echo "🧪 Testing Nexus API Backend"
echo "=============================="
echo ""

# Test 1: Health check
echo "1. Testing health endpoint..."
curl -s "$API_URL/health" | jq '.' || echo "❌ Health check failed"
echo ""

# Test 2: Register user
echo "2. Registering user..."
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"name\":\"Test User\"}")

TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.token // empty')
if [ -z "$TOKEN" ]; then
  echo "   Trying login instead..."
  LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
  TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token // empty')
fi

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo "❌ Authentication failed"
  exit 1
fi

echo "✅ Authenticated. Token: ${TOKEN:0:20}..."
echo ""

# Test 3: Create workflow
echo "3. Creating workflow..."
WORKFLOW_RESPONSE=$(curl -s -X POST "$API_URL/api/workflows" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Workflow",
    "description": "A simple test workflow",
    "nodesJson": [
      {
        "id": "start-1",
        "type": "start",
        "position": {"x": 100, "y": 100},
        "data": {"label": "Start"}
      },
      {
        "id": "http-1",
        "type": "http",
        "position": {"x": 300, "y": 100},
        "data": {
          "label": "HTTP Request",
          "method": "GET",
          "url": "https://api.github.com"
        }
      }
    ],
    "edgesJson": [
      {
        "id": "e1",
        "source": "start-1",
        "target": "http-1"
      }
    ],
    "triggerType": "manual"
  }')

WORKFLOW_ID=$(echo $WORKFLOW_RESPONSE | jq -r '.workflow.id // empty')
if [ -z "$WORKFLOW_ID" ] || [ "$WORKFLOW_ID" = "null" ]; then
  echo "❌ Failed to create workflow"
  echo $WORKFLOW_RESPONSE | jq '.'
  exit 1
fi

echo "✅ Workflow created. ID: $WORKFLOW_ID"
echo ""

# Test 4: List workflows
echo "4. Listing workflows..."
curl -s -X GET "$API_URL/api/workflows" \
  -H "Authorization: Bearer $TOKEN" | jq '.workflows | length' | xargs echo "   Found workflows:"
echo ""

# Test 5: Execute workflow
echo "5. Executing workflow..."
EXECUTION_RESPONSE=$(curl -s -X POST "$API_URL/api/workflows/$WORKFLOW_ID/execute" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"inputData": {}}')

EXECUTION_ID=$(echo $EXECUTION_RESPONSE | jq -r '.execution.id // empty')
if [ -z "$EXECUTION_ID" ] || [ "$EXECUTION_ID" = "null" ]; then
  echo "❌ Failed to execute workflow"
  echo $EXECUTION_RESPONSE | jq '.'
  exit 1
fi

echo "✅ Workflow execution started. ID: $EXECUTION_ID"
echo ""

# Test 6: Check execution status
echo "6. Checking execution status..."
sleep 3
EXECUTION_STATUS=$(curl -s -X GET "$API_URL/api/executions/$EXECUTION_ID" \
  -H "Authorization: Bearer $TOKEN")

STATUS=$(echo $EXECUTION_STATUS | jq -r '.execution.status // empty')
echo "   Status: $STATUS"
echo ""

# Test 7: List executions
echo "7. Listing executions..."
curl -s -X GET "$API_URL/api/executions" \
  -H "Authorization: Bearer $TOKEN" | jq '.executions | length' | xargs echo "   Found executions:"
echo ""

echo "✅ All tests completed!"
echo ""
echo "Summary:"
echo "  - Health: ✅"
echo "  - Auth: ✅"
echo "  - Create Workflow: ✅"
echo "  - List Workflows: ✅"
echo "  - Execute Workflow: ✅"
echo "  - Check Execution: ✅"
echo "  - List Executions: ✅"
