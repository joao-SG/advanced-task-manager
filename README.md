# Advanced Task Manager API with Authentication

A comprehensive task management REST API built with Node.js, Express, TypeScript, MongoDB, and JWT authentication. This project implements user authentication, task assignment to developers, advanced filtering, search, and statistics.

## 🚀 Features

### Authentication & Authorization
- **JWT Authentication** - Secure token-based authentication
- **User Registration** - Create developer accounts with password hashing
- **User Login** - Authenticate and receive JWT tokens
- **Protected Routes** - Middleware-protected endpoints

### Task Management
- **Full CRUD Operations** - Create, Read, Update, Delete tasks
- **Task Assignment** - Assign tasks to developers
- **Advanced Filtering** - Filter by status, priority, assigned developer
- **Text Search** - Search tasks by title and description
- **Statistics** - Get comprehensive task statistics
- **Pagination** - All list endpoints support pagination

### Developer Management
- **Developer Profiles** - Name, email, skills, join date
- **Password Security** - Bcrypt hashing with salt
- **View Developers** - List all developers with pagination
- **Developer Tasks** - View all tasks assigned to a specific developer

## 📋 Prerequisites

- **Node.js** >= 18.x
- **MongoDB Atlas** account (or local MongoDB)
- **npm** or **yarn**

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd advanced-task-manager
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB_NAME=advanced-task-manager

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:4000
```

**Important**: Replace the MongoDB URI with your actual credentials from MongoDB Atlas.

### 4. Run the server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm run build
npm start
```

The server will start on `http://localhost:4000`

## 📚 Architecture

This project follows the **Controller-Service-Repository** pattern:

```
src/
├── config/           # Configuration (env, database)
├── controllers/      # HTTP request handlers
├── services/         # Business logic
├── repositories/     # Data access layer
├── models/           # Mongoose schemas
├── routes/           # API route definitions
├── middleware/       # Express middleware (auth)
├── utils/            # Utility functions (JWT, responses)
├── types/            # TypeScript type definitions
├── app.ts            # Express app setup
└── server.ts         # Server entry point
```

### Key Concepts

1. **Controllers**: Handle HTTP requests/responses
2. **Services**: Contain business logic and validation
3. **Repositories**: Direct database operations using Mongoose
4. **Models**: Mongoose schemas with validation and hooks
5. **Middleware**: Authentication, logging, error handling
6. **Utils**: Reusable helper functions

## 🔐 API Endpoints

### Authentication

#### Register Developer
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "skills": ["Node.js", "TypeScript", "MongoDB"]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "developer": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "skills": ["Node.js", "TypeScript", "MongoDB"],
      "joinedAt": "2025-10-21T10:00:00.000Z"
    }
  },
  "message": "Developer registered successfully"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "developer": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "skills": ["Node.js", "TypeScript", "MongoDB"],
      "joinedAt": "2025-10-21T10:00:00.000Z"
    }
  },
  "message": "Login successful"
}
```

#### Get Current Developer
```http
GET /api/auth/me
Authorization: Bearer <your-jwt-token>
```

### Developers

#### Get All Developers
```http
GET /api/developers?limit=10&offset=0
Authorization: Bearer <your-jwt-token>
```

#### Get Developer by ID
```http
GET /api/developers/:id
Authorization: Bearer <your-jwt-token>
```

### Tasks

**Note**: All task endpoints require authentication.

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Implement user authentication",
  "description": "Add JWT authentication to the API",
  "status": "todo",
  "priority": "high",
  "dueDate": "2025-10-30",
  "assignedTo": "507f1f77bcf86cd799439011"
}
```

#### Get All Tasks (with filtering)
```http
GET /api/tasks?limit=10&offset=0&status=todo&priority=high&assignedTo=507f1f77bcf86cd799439011
Authorization: Bearer <your-jwt-token>
```

**Query Parameters**:
- `limit` - Number of tasks to return (default: 10)
- `offset` - Number of tasks to skip (default: 0)
- `status` - Filter by status: `todo`, `in_progress`, `done`, `cancelled`
- `priority` - Filter by priority: `low`, `medium`, `high`, `urgent`
- `assignedTo` - Filter by developer ID
- `search` - Search in title and description

#### Get Task by ID
```http
GET /api/tasks/:id
Authorization: Bearer <your-jwt-token>
```

#### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "status": "in_progress",
  "priority": "urgent"
}
```

#### Assign Task to Developer
```http
PUT /api/tasks/:id/assign
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "developerId": "507f1f77bcf86cd799439011"
}
```

#### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <your-jwt-token>
```

#### Get Tasks by Status
```http
GET /api/tasks/status/:status
Authorization: Bearer <your-jwt-token>
```

Example: `GET /api/tasks/status/in_progress`

#### Get Tasks by Developer
```http
GET /api/tasks/developer/:developerId
Authorization: Bearer <your-jwt-token>
```

#### Search Tasks
```http
GET /api/tasks/search?query=authentication
Authorization: Bearer <your-jwt-token>
```

#### Get Task Statistics
```http
GET /api/tasks/stats
Authorization: Bearer <your-jwt-token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total": 150,
    "todo": 45,
    "inProgress": 30,
    "done": 70,
    "cancelled": 5,
    "byPriority": {
      "low": 20,
      "medium": 60,
      "high": 50,
      "urgent": 20
    },
    "assigned": 120,
    "unassigned": 30
  }
}
```

## 🔒 Authentication Flow

1. **Register** or **Login** to get a JWT token
2. Include the token in the `Authorization` header for protected routes:
   ```
   Authorization: Bearer <your-jwt-token>
   ```
3. The server validates the token and extracts developer info
4. If valid, the request proceeds; otherwise, returns 401 Unauthorized

## 📊 Data Models

### Developer
```typescript
{
  id: string;
  name: string;
  email: string;
  password: string; // Hashed with bcrypt
  skills: string[];
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Task
```typescript
{
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string; // Developer ID
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

## 🧪 Testing with curl

### 1. Register a developer
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "skills": ["Node.js", "TypeScript"]
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Copy the `token` from the response.

### 3. Create a task (use the token)
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Test Task",
    "description": "This is a test task",
    "status": "todo",
    "priority": "high"
  }'
```

### 4. Get all tasks
```bash
curl -X GET http://localhost:4000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=4000
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=use-a-strong-random-secret-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://your-frontend-domain.com
```

## 📝 Scripts

- `npm run dev` - Start development server with auto-reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production server
- `npm run lint` - Run linter (if configured)

## 🛠️ Technologies Used

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Type safety
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Zod** - Environment validation
- **CORS** - Cross-origin resource sharing
- **ts-node-dev** - Development auto-reload

## 📖 Learning Concepts

### Controller-Service-Repository Pattern
- **Separation of Concerns**: Each layer has a specific responsibility
- **Testability**: Easy to unit test each layer independently
- **Maintainability**: Changes in one layer don't affect others

### JWT Authentication
- **Stateless**: Server doesn't store session data
- **Scalable**: Works well in distributed systems
- **Secure**: Tokens are signed and can expire

### Password Security
- **Hashing**: Passwords are hashed with bcrypt (salt rounds: 10)
- **Never Stored Plain**: Original passwords are never stored
- **Comparison**: Uses bcrypt.compare() for verification

### MongoDB Indexing
- **Performance**: Indexes speed up queries
- **Text Search**: Full-text search on title and description
- **Compound Indexes**: Multiple fields for common queries

### TypeScript
- **Type Safety**: Catch errors at compile time
- **IntelliSense**: Better IDE support
- **Interfaces**: Define data shapes

## 🤝 Contributing

Feel free to submit issues or pull requests for improvements!

## 📄 License

This project is for educational purposes.

