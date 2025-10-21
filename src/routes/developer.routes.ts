import { Router } from 'express';
import { DeveloperController } from '../controllers/developer.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new DeveloperController();

// Public routes (no authentication required)
router.post('/register', controller.register);
router.post('/login', controller.login);

// Protected routes (authentication required)
router.get('/me', authenticate, controller.getCurrentDeveloper);
router.get('/', authenticate, controller.getAllDevelopers);
router.get('/:id', authenticate, controller.getDeveloperById);

export default router;

