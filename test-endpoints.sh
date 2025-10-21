#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

BASE_URL="http://localhost:4000"

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Advanced Task Manager API Test Suite     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}\n"

# 1. Register Developer
echo -e "${GREEN}[1/15] Registering developer Alice...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Developer",
    "email": "alice@example.com",
    "password": "password123",
    "skills": ["Node.js", "TypeScript", "MongoDB", "React"]
  }')

echo "$REGISTER_RESPONSE" | jq '.' || echo "$REGISTER_RESPONSE"

TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.data.token')
ALICE_ID=$(echo "$REGISTER_RESPONSE" | jq -r '.data.developer.id')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo -e "${RED}Failed to get token. Exiting.${NC}"
  exit 1
fi

echo -e "✓ Token received: ${TOKEN:0:20}..."
echo -e "✓ Alice ID: $ALICE_ID\n"

# 2. Register Another Developer
echo -e "${GREEN}[2/15] Registering developer Bob...${NC}"
BOB_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Developer",
    "email": "bob@example.com",
    "password": "password456",
    "skills": ["Python", "Django", "PostgreSQL"]
  }')

BOB_ID=$(echo "$BOB_RESPONSE" | jq -r '.data.developer.id')
echo -e "✓ Bob ID: $BOB_ID\n"

# 3. Login
echo -e "${GREEN}[3/15] Testing login...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123"
  }')

echo "$LOGIN_RESPONSE" | jq '.success, .message' || echo "$LOGIN_RESPONSE"
echo ""

# 4. Get Current Developer
echo -e "${GREEN}[4/15] Getting current developer...${NC}"
curl -s -X GET "$BASE_URL/api/auth/me" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {name, email, skills}'
echo ""

# 5. Create Tasks
echo -e "${GREEN}[5/15] Creating task 1 (high priority, assigned)...${NC}"
TASK1_RESPONSE=$(curl -s -X POST $BASE_URL/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"title\": \"Implement JWT authentication\",
    \"description\": \"Add secure token-based authentication to the API\",
    \"status\": \"in_progress\",
    \"priority\": \"high\",
    \"dueDate\": \"2025-10-30\",
    \"assignedTo\": \"$ALICE_ID\"
  }")

TASK1_ID=$(echo "$TASK1_RESPONSE" | jq -r '.data.id')
echo -e "✓ Task 1 ID: $TASK1_ID\n"

echo -e "${GREEN}[6/15] Creating task 2 (medium priority, unassigned)...${NC}"
TASK2_RESPONSE=$(curl -s -X POST $BASE_URL/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Write API documentation",
    "description": "Create comprehensive documentation for all endpoints",
    "status": "todo",
    "priority": "medium",
    "dueDate": "2025-11-05"
  }')

TASK2_ID=$(echo "$TASK2_RESPONSE" | jq -r '.data.id')
echo -e "✓ Task 2 ID: $TASK2_ID\n"

echo -e "${GREEN}[7/15] Creating task 3 (urgent priority)...${NC}"
curl -s -X POST $BASE_URL/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Fix production bug",
    "description": "Critical bug in payment processing",
    "status": "todo",
    "priority": "urgent",
    "dueDate": "2025-10-22"
  }' | jq '.success, .message'
echo ""

# 8. Get All Tasks
echo -e "${GREEN}[8/15] Getting all tasks with pagination...${NC}"
curl -s -X GET "$BASE_URL/api/tasks?limit=10&offset=0" \
  -H "Authorization: Bearer $TOKEN" | jq '.success, .pagination, (.data | length)'
echo ""

# 9. Get Tasks by Status
echo -e "${GREEN}[9/15] Getting TODO tasks...${NC}"
curl -s -X GET "$BASE_URL/api/tasks/status/todo" \
  -H "Authorization: Bearer $TOKEN" | jq '(.data | length), .data[0].status'
echo ""

# 10. Get Tasks by Developer
echo -e "${GREEN}[10/15] Getting tasks assigned to Alice...${NC}"
curl -s -X GET "$BASE_URL/api/tasks/developer/$ALICE_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '(.data | length), .data[0].title'
echo ""

# 11. Search Tasks
echo -e "${GREEN}[11/15] Searching for 'authentication'...${NC}"
curl -s -X GET "$BASE_URL/api/tasks/search?query=authentication" \
  -H "Authorization: Bearer $TOKEN" | jq '.success, (.data | length)'
echo ""

# 12. Get Task Statistics
echo -e "${GREEN}[12/15] Getting task statistics...${NC}"
curl -s -X GET "$BASE_URL/api/tasks/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.data'
echo ""

# 13. Update Task
echo -e "${GREEN}[13/15] Updating task 2...${NC}"
curl -s -X PUT "$BASE_URL/api/tasks/$TASK2_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "in_progress",
    "priority": "high"
  }' | jq '.success, .message, .data | {title, status, priority}'
echo ""

# 14. Assign Task
echo -e "${GREEN}[14/15] Assigning task 2 to Bob...${NC}"
curl -s -X PUT "$BASE_URL/api/tasks/$TASK2_ID/assign" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"developerId\": \"$BOB_ID\"
  }" | jq '.success, .message'
echo ""

# 15. Get All Developers
echo -e "${GREEN}[15/15] Getting all developers...${NC}"
curl -s -X GET "$BASE_URL/api/developers?limit=10&offset=0" \
  -H "Authorization: Bearer $TOKEN" | jq '.data[] | {name, email, skills}'
echo ""

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║          All Tests Completed! ✓            ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
