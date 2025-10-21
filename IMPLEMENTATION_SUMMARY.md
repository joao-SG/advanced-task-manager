# Advanced Task Manager - Implementation Summary

## 🎯 Project Overview

This project is a **production-ready RESTful API** for task management with user authentication, built as part of a Node.js/Express upskilling exercise for a frontend developer.

**GitHub Repository**: https://github.com/joao-SG/advanced-task-manager

## ✨ Key Features Implemented

### 1. Authentication & Authorization
- **JWT (JSON Web Tokens)** for stateless authentication
- **Bcrypt** for secure password hashing (10 salt rounds)
- **Protected routes** with authentication middleware
- **Token-based** access control

### 2. User Management (Developers)
- Developer registration with email validation
- Secure login with password verification
- Developer profiles with skills
- List all developers with pagination

### 3. Task Management
- **Full CRUD operations** (Create, Read, Update, Delete)
- **Task assignment** to developers
- **Status tracking**: todo, in_progress, done, cancelled
- **Priority levels**: low, medium, high, urgent
- **Due dates** for deadlines
- **Timestamps** (createdAt, updatedAt) automatically managed

### 4. Advanced Features
- **Filtering**: By status, priority, assigned developer
- **Text Search**: Full-text search in titles and descriptions
- **Pagination**: limit and offset parameters
- **Statistics**: Aggregated data about tasks
- **Task assignment**: Assign/unassign tasks to developers

## 🏗️ Architecture

### Controller-Service-Repository Pattern

```
┌─────────────────────────────────────────┐
│           HTTP Request (Client)         │
└──────────────────┬──────────────────────┘
                   │
         ┌─────────▼──────────┐
         │   Controllers       │  ◄─── Handle HTTP, validation
         │  (HTTP Layer)       │
         └─────────┬───────────┘
                   │
         ┌─────────▼──────────┐
         │    Services         │  ◄─── Business logic
         │  (Business Logic)   │
         └─────────┬───────────┘
                   │
         ┌─────────▼──────────┐
         │   Repositories      │  ◄─── Data access
         │  (Data Layer)       │
         └─────────┬───────────┘
                   │
         ┌─────────▼──────────┐
         │   MongoDB (via      │
         │   Mongoose ODM)     │
         └─────────────────────┘
```

### Why This Pattern?

1. **Separation of Concerns**: Each layer has a single responsibility
2. **Testability**: Easy to mock and unit test each layer
3. **Maintainability**: Changes in one layer don't affect others
4. **Scalability**: Easy to add new features
5. **Code Reusability**: Services can be used by multiple controllers

## 📁 Project Structure

```
advanced-task-manager/
├── src/
│   ├── config/           # Configuration and environment
│   │   ├── env.config.ts    # Environment validation with Zod
│   │   ├── database.ts      # MongoDB connection
│   │   └── index.ts         # Exports
│   │
│   ├── controllers/      # HTTP request handlers
│   │   ├── developer.controller.ts
│   │   └── task.controller.ts
│   │
│   ├── services/         # Business logic
│   │   ├── developer.service.ts
│   │   └── task.service.ts
│   │
│   ├── repositories/     # Data access layer
│   │   ├── developer.repository.ts
│   │   └── task.repository.ts
│   │
│   ├── models/           # Mongoose schemas
│   │   ├── developer.model.ts
│   │   └── task.model.ts
│   │
│   ├── routes/           # API route definitions
│   │   ├── developer.routes.ts
│   │   └── task.routes.ts
│   │
│   ├── middleware/       # Express middleware
│   │   └── auth.middleware.ts
│   │
│   ├── utils/            # Utility functions
│   │   ├── jwt.util.ts        # JWT operations
│   │   └── response.util.ts   # Standardized responses
│   │
│   ├── types/            # TypeScript definitions
│   │   ├── developer.types.ts
│   │   └── task.types.ts
│   │
│   ├── app.ts            # Express app setup
│   └── server.ts         # Server entry point
│
├── .env                  # Environment variables (not in git)
├── .gitignore
├── package.json
├── tsconfig.json
├── README.md
├── TEST_GUIDE.md
└── test-endpoints.sh     # Automated test script
```

## 🔐 Authentication Flow

```
┌──────────┐
│  Client  │
└────┬─────┘
     │
     │ 1. POST /api/auth/register
     │    { email, password, name, skills }
     ▼
┌─────────────┐
│  Controller │  ◄─── Validates input
└──────┬──────┘
       │
       │ 2. Hash password with bcrypt
       ▼
┌──────────────┐
│   Service    │  ◄─── Check email uniqueness
└──────┬───────┘
       │
       │ 3. Save to database
       ▼
┌──────────────┐
│  Repository  │  ◄─── Create developer record
└──────┬───────┘
       │
       │ 4. Generate JWT token
       ▼
┌──────────────┐
│   JWT Util   │  ◄─── Sign token with secret
└──────┬───────┘
       │
       │ 5. Return { token, developer }
       ▼
┌──────────────┐
│    Client    │  ◄─── Store token
└──────────────┘
       │
       │ For authenticated requests:
       │ Authorization: Bearer <token>
       ▼
┌──────────────┐
│  Middleware  │  ◄─── Verify token, attach user to req
└──────┬───────┘
       │
       │ If valid, proceed
       ▼
┌──────────────┐
│  Controller  │  ◄─── Access req.developer
└──────────────┘
```

## 🗄️ Database Design

### Developer Model
```typescript
{
  _id: ObjectId,
  name: string,           // "Alice Developer"
  email: string,          // "alice@example.com" (unique, indexed)
  password: string,       // Hashed with bcrypt
  skills: string[],       // ["Node.js", "TypeScript", "MongoDB"]
  joinedAt: Date,         // Auto-set on creation
  createdAt: Date,        // Mongoose timestamp
  updatedAt: Date         // Mongoose timestamp
}
```

**Indexes:**
- `email` (unique, for login lookup)

**Hooks:**
- `pre('save')` - Automatically hash password before saving

### Task Model
```typescript
{
  _id: ObjectId,
  title: string,          // "Implement JWT authentication"
  description: string,    // "Add secure token-based..."
  status: enum,           // "todo" | "in_progress" | "done" | "cancelled"
  priority: enum,         // "low" | "medium" | "high" | "urgent"
  assignedTo: ObjectId?,  // Reference to Developer (optional)
  dueDate: Date?,         // Optional deadline
  createdAt: Date,        // Mongoose timestamp
  updatedAt: Date         // Mongoose timestamp
}
```

**Indexes:**
- `status` - For filtering by status
- `priority` - For filtering by priority
- `assignedTo` - For finding tasks by developer
- `{ status, priority }` - Compound index for combined queries
- Text index on `title` and `description` - For search

## 🔑 Key Concepts Explained

### 1. JWT (JSON Web Tokens)

**What is it?**
A compact, self-contained way to securely transmit information between parties as a JSON object.

**Structure:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.  ◄── Header
eyJkZXZlbG9wZXJJZCI6IjY4ZjciLCJlbWF...  ◄── Payload
7gR-dP1AYMmDvawJKClb7JSQurwsJsdzrRTDW  ◄── Signature
```

**How it works:**
1. User logs in with email/password
2. Server verifies credentials
3. Server creates JWT with user info (developerId, email)
4. Server signs token with secret key
5. Client stores token
6. Client sends token in `Authorization: Bearer <token>` header
7. Server verifies signature and extracts user info

**Benefits:**
- **Stateless**: No session storage on server
- **Scalable**: Works across multiple servers
- **Secure**: Cryptographically signed
- **Fast**: No database lookup on each request

### 2. Password Hashing with Bcrypt

**Why hash passwords?**
- Never store plain-text passwords
- If database is compromised, passwords are still safe
- One-way function (can't reverse)

**How bcrypt works:**
```typescript
const salt = await bcrypt.genSalt(10);        // Generate random salt
const hash = await bcrypt.hash(password, salt); // Hash password + salt

// Stored in database: $2b$10$XYZ... (includes salt)
```

**Verification:**
```typescript
const isValid = await bcrypt.compare(
  candidatePassword,  // User input
  storedHash          // From database
);
```

### 3. Mongoose ODM

**What is ODM (Object Data Modeling)?**
A library that maps between JavaScript objects and MongoDB documents.

**Benefits:**
- **Schema validation**: Ensure data integrity
- **Type safety**: Works great with TypeScript
- **Middleware hooks**: Run code before/after operations
- **Virtual fields**: Computed properties
- **Relationships**: Reference other documents
- **Indexes**: Optimize queries

**Example:**
```typescript
const TaskSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  }
});

TaskSchema.index({ status: 1 }); // Create index for performance
```

### 4. Middleware Pattern

**What is middleware?**
Functions that have access to request, response, and next function in the application's request-response cycle.

**Authentication Middleware:**
```typescript
export const authenticate = async (req, res, next) => {
  // 1. Extract token from header
  const token = extractToken(req.headers.authorization);
  
  // 2. Verify token
  const payload = verifyToken(token);
  
  // 3. Check if user exists
  const developer = await findDeveloper(payload.id);
  
  // 4. Attach to request
  req.developer = payload;
  
  // 5. Continue to next handler
  next();
};
```

### 5. REST API Principles

**Resource-based URLs:**
```
GET    /api/tasks           # Get all tasks
GET    /api/tasks/:id       # Get one task
POST   /api/tasks           # Create task
PUT    /api/tasks/:id       # Update task
DELETE /api/tasks/:id       # Delete task
```

**HTTP Status Codes:**
- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - No/invalid token
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Duplicate (e.g., email)
- `500 Internal Server Error` - Server error

**Standardized Responses:**
```typescript
{
  success: boolean,
  data?: any,
  message?: string,
  error?: string,
  pagination?: {
    total: number,
    limit: number,
    offset: number,
    hasMore: boolean
  }
}
```

## 🧪 Testing

All endpoints were tested with the automated test script:

```bash
./test-endpoints.sh
```

**Test Results:**
✅ 15/15 tests passed

**Tested scenarios:**
- Developer registration (2 users)
- Login authentication
- Token validation
- Task creation (multiple priorities/statuses)
- Task listing with pagination
- Filtering by status
- Filtering by developer
- Text search
- Task statistics
- Task updates
- Task assignment
- Developer listing

## 📊 Statistics Example

The `/api/tasks/stats` endpoint returns comprehensive metrics:

```json
{
  "total": 5,
  "todo": 2,
  "inProgress": 2,
  "done": 1,
  "cancelled": 0,
  "byPriority": {
    "low": 1,
    "medium": 1,
    "high": 2,
    "urgent": 1
  },
  "assigned": 3,
  "unassigned": 2
}
```

This is useful for dashboards and analytics.

## 🚀 Running the Project

### Prerequisites
- Node.js >= 18.x
- MongoDB Atlas account
- npm or yarn

### Setup
```bash
# 1. Clone repository
git clone https://github.com/joao-SG/advanced-task-manager.git
cd advanced-task-manager

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 4. Start development server
npm run dev

# 5. Server runs on http://localhost:4000
```

### Testing
```bash
# Run automated tests
./test-endpoints.sh

# Or test manually with curl
curl http://localhost:4000/
```

## 🔒 Security Considerations

1. **Environment Variables**: Sensitive data (JWT_SECRET, MONGODB_URI) in .env (not committed)
2. **Password Hashing**: Bcrypt with salt rounds
3. **JWT Expiration**: Tokens expire after 7 days
4. **Input Validation**: All inputs validated before processing
5. **Error Messages**: Don't leak sensitive information
6. **CORS**: Configured for specific origins
7. **Password Requirements**: Minimum 6 characters (can be extended)
8. **Email Validation**: Regex pattern matching
9. **MongoDB Injection**: Mongoose sanitizes queries
10. **Rate Limiting**: Can be added (e.g., express-rate-limit)

## 🎓 Learning Outcomes

### Technical Skills
- ✅ Node.js & Express framework
- ✅ TypeScript for type safety
- ✅ MongoDB & Mongoose ODM
- ✅ JWT authentication
- ✅ Bcrypt password hashing
- ✅ RESTful API design
- ✅ MVC/Repository pattern
- ✅ Middleware implementation
- ✅ Environment configuration
- ✅ Git & GitHub workflow

### Software Engineering Concepts
- ✅ Separation of concerns
- ✅ Single responsibility principle
- ✅ Dependency injection
- ✅ Error handling
- ✅ Database indexing
- ✅ API documentation
- ✅ Testing strategies
- ✅ Security best practices

## 📈 Future Enhancements

Potential improvements for learning:

1. **Testing**
   - Unit tests with Jest
   - Integration tests
   - API testing with Supertest

2. **Advanced Features**
   - Task comments/notes
   - File attachments
   - Email notifications
   - WebSocket for real-time updates
   - Task dependencies
   - Recurring tasks

3. **Security**
   - Rate limiting
   - Password strength validation
   - 2FA (Two-Factor Authentication)
   - Refresh tokens
   - Account verification via email

4. **DevOps**
   - Docker containerization
   - CI/CD pipeline
   - Monitoring (Prometheus, Grafana)
   - Logging (Winston, Morgan)
   - API documentation (Swagger/OpenAPI)

5. **Performance**
   - Redis caching
   - Query optimization
   - Pagination cursor-based
   - Database connection pooling

## 📚 Resources Used

- **Express.js**: https://expressjs.com/
- **Mongoose**: https://mongoosejs.com/
- **JWT**: https://jwt.io/
- **Bcrypt**: https://github.com/kelektiv/node.bcrypt.js
- **TypeScript**: https://www.typescriptlang.org/
- **MongoDB**: https://www.mongodb.com/

## 🤝 Contributing

This is a learning project. Feel free to:
- Fork the repository
- Experiment with new features
- Share improvements
- Use as a template for your projects

## 📝 License

This project is for educational purposes.

---

**Built with ❤️ by João (joao-SG) as part of Node.js upskilling journey**

**GitHub**: https://github.com/joao-SG/advanced-task-manager

