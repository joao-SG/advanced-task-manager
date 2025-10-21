import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config';
import taskRoutes from './routes/task.routes';
import developerRoutes from './routes/developer.routes';

const app: Application = express();

// Middleware
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/auth', developerRoutes); // /api/auth/register, /api/auth/login
app.use('/api/developers', developerRoutes); // /api/developers, /api/developers/:id

// Home route
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Advanced Task Manager API with Authentication',
    version: '2.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (requires auth)'
      },
      developers: {
        list: 'GET /api/developers (requires auth)',
        getById: 'GET /api/developers/:id (requires auth)'
      },
      tasks: {
        create: 'POST /api/tasks (requires auth)',
        list: 'GET /api/tasks (requires auth)',
        getById: 'GET /api/tasks/:id (requires auth)',
        update: 'PUT /api/tasks/:id (requires auth)',
        delete: 'DELETE /api/tasks/:id (requires auth)',
        byStatus: 'GET /api/tasks/status/:status (requires auth)',
        byDeveloper: 'GET /api/tasks/developer/:developerId (requires auth)',
        assign: 'PUT /api/tasks/:id/assign (requires auth)',
        search: 'GET /api/tasks/search?query=keyword (requires auth)',
        stats: 'GET /api/tasks/stats (requires auth)'
      }
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: err.message
  });
});

export default app;

