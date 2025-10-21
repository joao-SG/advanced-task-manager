import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new TaskController();

// All task routes require authentication
router.use(authenticate);

// Task CRUD
router.post('/', controller.createTask);
router.get('/', controller.getAllTasks);
router.get('/stats', controller.getTaskStats); // Must be before /:id
router.get('/search', controller.searchTasks); // Must be before /:id
router.get('/status/:status', controller.getTasksByStatus);
router.get('/developer/:developerId', controller.getTasksByDeveloper);
router.get('/:id', controller.getTaskById);
router.put('/:id', controller.updateTask);
router.put('/:id/assign', controller.assignTask);
router.delete('/:id', controller.deleteTask);

export default router;

