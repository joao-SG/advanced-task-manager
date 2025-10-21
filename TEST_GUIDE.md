# API Testing Guide

This guide will help you test all the endpoints of the Advanced Task Manager API.

## Prerequisites

1. Server must be running: `npm run dev`
2. MongoDB must be connected
3. Use a tool like **curl**, **Postman**, or **Thunder Client** (VS Code extension)

## Step-by-Step Testing

### Step 1: Register a Developer

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Developer",
    "email": "alice@example.com",
    "password": "password123",
    "skills": ["Node.js", "TypeScript", "MongoDB", "React"]
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "developer": {
      "id": "...",
      "name": "Alice Developer",
      "email": "alice@example.com",
      "skills": ["Node.js", "TypeScript", "MongoDB", "React"],
      "joinedAt": "2025-10-21T..."
    }
  },
  "message": "Developer registered successfully"
}
```

**Save the token!** You'll need it for authenticated requests.

### Step 2: Register Another Developer (for testing task assignment)

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Developer",
    "email": "bob@example.com",
    "password": "password456",
    "skills": ["Python", "Django", "PostgreSQL"]
  }'
```

Save Bob's developer ID from the response.

### Step 3: Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123"
  }'
```

### Step 4: Get Current Developer (requires auth)

```bash
curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 5: Get All Developers

```bash
curl -X GET http://localhost:4000/api/developers \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 6: Create Tasks

**Task 1: High priority, assigned**
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Implement JWT authentication",
    "description": "Add secure token-based authentication to the API",
    "status": "in_progress",
    "priority": "high",
    "dueDate": "2025-10-30",
    "assignedTo": "ALICE_DEVELOPER_ID"
  }'
```

**Task 2: Medium priority, unassigned**
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Write API documentation",
    "description": "Create comprehensive documentation for all endpoints",
    "status": "todo",
    "priority": "medium",
    "dueDate": "2025-11-05"
  }'
```

**Task 3: Urgent priority**
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Fix production bug",
    "description": "Critical bug in payment processing",
    "status": "todo",
    "priority": "urgent",
    "dueDate": "2025-10-22"
  }'
```

**Task 4: Low priority**
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Update dependencies",
    "description": "Update npm packages to latest versions",
    "status": "todo",
    "priority": "low"
  }'
```

**Task 5: Completed task**
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Set up MongoDB",
    "description": "Configure MongoDB Atlas and connect to application",
    "status": "done",
    "priority": "high",
    "assignedTo": "BOB_DEVELOPER_ID"
  }'
```

### Step 7: Get All Tasks (with pagination)

```bash
curl -X GET "http://localhost:4000/api/tasks?limit=10&offset=0" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 8: Filter Tasks by Status

**Get all TODO tasks:**
```bash
curl -X GET "http://localhost:4000/api/tasks/status/todo" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Get all IN_PROGRESS tasks:**
```bash
curl -X GET "http://localhost:4000/api/tasks/status/in_progress" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Get all DONE tasks:**
```bash
curl -X GET "http://localhost:4000/api/tasks/status/done" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 9: Filter Tasks by Priority

```bash
curl -X GET "http://localhost:4000/api/tasks?priority=high" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

```bash
curl -X GET "http://localhost:4000/api/tasks?priority=urgent" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 10: Get Tasks by Developer

```bash
curl -X GET "http://localhost:4000/api/tasks/developer/ALICE_DEVELOPER_ID" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 11: Search Tasks

**Search for "authentication":**
```bash
curl -X GET "http://localhost:4000/api/tasks/search?query=authentication" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Search for "bug":**
```bash
curl -X GET "http://localhost:4000/api/tasks/search?query=bug" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 12: Get Task Statistics

```bash
curl -X GET "http://localhost:4000/api/tasks/stats" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "total": 5,
    "todo": 3,
    "inProgress": 1,
    "done": 1,
    "cancelled": 0,
    "byPriority": {
      "low": 1,
      "medium": 1,
      "high": 2,
      "urgent": 1
    },
    "assigned": 2,
    "unassigned": 3
  }
}
```

### Step 13: Get Single Task

```bash
curl -X GET "http://localhost:4000/api/tasks/TASK_ID" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 14: Update Task

```bash
curl -X PUT "http://localhost:4000/api/tasks/TASK_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "status": "in_progress",
    "priority": "urgent"
  }'
```

### Step 15: Assign Task to Developer

```bash
curl -X PUT "http://localhost:4000/api/tasks/TASK_ID/assign" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "developerId": "BOB_DEVELOPER_ID"
  }'
```

### Step 16: Delete Task

```bash
curl -X DELETE "http://localhost:4000/api/tasks/TASK_ID" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 17: Advanced Filtering (multiple filters)

**Get high priority TODO tasks:**
```bash
curl -X GET "http://localhost:4000/api/tasks?status=todo&priority=high" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Get tasks assigned to Alice with pagination:**
```bash
curl -X GET "http://localhost:4000/api/tasks?assignedTo=ALICE_DEVELOPER_ID&limit=5&offset=0" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Search with filters:**
```bash
curl -X GET "http://localhost:4000/api/tasks?search=bug&priority=urgent" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Testing Authentication Errors

### 1. Missing Token
```bash
curl -X GET "http://localhost:4000/api/tasks"
```

**Expected:** 401 Unauthorized

### 2. Invalid Token
```bash
curl -X GET "http://localhost:4000/api/tasks" \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected:** 401 Unauthorized

### 3. Duplicate Email Registration
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test",
    "email": "alice@example.com",
    "password": "test123"
  }'
```

**Expected:** 409 Conflict - "Email already registered"

### 4. Wrong Password
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "wrongpassword"
  }'
```

**Expected:** 401 Unauthorized - "Invalid email or password"

## Testing Validation Errors

### 1. Create Task Without Required Fields
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Only title"
  }'
```

**Expected:** 400 Bad Request - "Title and description are required"

### 2. Assign Task to Non-existent Developer
```bash
curl -X PUT "http://localhost:4000/api/tasks/TASK_ID/assign" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "developerId": "507f1f77bcf86cd799439011"
  }'
```

**Expected:** 400 Bad Request - "Developer not found"

## Quick Test Script

Save this as `test-api.sh` and make it executable:

```bash
#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:4000"

echo -e "${BLUE}=== Testing Advanced Task Manager API ===${NC}\n"

# 1. Register Developer
echo -e "${GREEN}1. Registering developer...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Developer",
    "email": "test@example.com",
    "password": "password123",
    "skills": ["Node.js", "TypeScript"]
  }')

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
DEV_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

echo "Token: $TOKEN"
echo "Developer ID: $DEV_ID"
echo ""

# 2. Create Task
echo -e "${GREEN}2. Creating task...${NC}"
TASK_RESPONSE=$(curl -s -X POST $BASE_URL/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Test Task",
    "description": "This is a test task",
    "status": "todo",
    "priority": "high"
  }')

TASK_ID=$(echo $TASK_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo "Task ID: $TASK_ID"
echo ""

# 3. Get All Tasks
echo -e "${GREEN}3. Getting all tasks...${NC}"
curl -s -X GET "$BASE_URL/api/tasks" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# 4. Get Task Stats
echo -e "${GREEN}4. Getting task statistics...${NC}"
curl -s -X GET "$BASE_URL/api/tasks/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

echo -e "${BLUE}=== Testing Complete ===${NC}"
```

## Using Postman

If you prefer a GUI, import this collection into Postman:

1. Create a new environment with:
   - `BASE_URL`: `http://localhost:4000`
   - `TOKEN`: (will be set after login)
   - `DEVELOPER_ID`: (will be set after register)
   - `TASK_ID`: (will be set after creating a task)

2. Create requests for each endpoint as documented above

3. Use Postman's "Tests" feature to automatically save tokens and IDs

## Tips

- Always save the JWT token after registration/login
- Save developer IDs and task IDs for testing relationships
- Test error cases to ensure proper validation
- Check the MongoDB database to verify data persistence
- Monitor the server console for request logs

## What You've Built

This API demonstrates:

✅ **Authentication** - JWT-based secure authentication
✅ **Authorization** - Protected routes with middleware
✅ **CRUD Operations** - Full Create, Read, Update, Delete
✅ **Relationships** - Tasks assigned to Developers
✅ **Advanced Queries** - Filtering, searching, pagination
✅ **Statistics** - Aggregated data
✅ **Security** - Password hashing, token validation
✅ **Architecture** - Clean separation of concerns
✅ **TypeScript** - Type-safe code
✅ **MongoDB** - NoSQL database with Mongoose ODM

Congratulations on building a production-ready API! 🎉

