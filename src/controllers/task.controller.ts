import { Request, Response } from 'express';
import { TaskService } from '../services/task.service';
import { ResponseUtil } from '../utils/response.util';
import { CreateTaskDTO, UpdateTaskDTO, TaskListQuery, AssignTaskDTO } from '../types/task.types';

export class TaskController {
  private service: TaskService;

  constructor() {
    this.service = new TaskService();
  }

  /**
   * POST /api/tasks
   * Create a new task
   */
  createTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const data: CreateTaskDTO = req.body;

      // Validation
      if (!data.title || !data.description) {
        ResponseUtil.badRequest(res, 'Title and description are required');
        return;
      }

      const task = await this.service.createTask(data);

      ResponseUtil.created(res, task, 'Task created successfully');
    } catch (error) {
      console.error('Create task error:', error);
      if (error instanceof Error) {
        ResponseUtil.badRequest(res, error.message);
      } else {
        ResponseUtil.internalError(res);
      }
    }
  };

  /**
   * GET /api/tasks
   * Get all tasks with filtering, search, and pagination
   */
  getAllTasks = async (req: Request, res: Response): Promise<void> => {
    try {
      const query: TaskListQuery = {
        limit: parseInt(req.query.limit as string) || 10,
        offset: parseInt(req.query.offset as string) || 0,
        status: req.query.status as any,
        priority: req.query.priority as any,
        assignedTo: req.query.assignedTo as string,
        search: req.query.search as string
      };

      const { tasks, total } = await this.service.getAllTasks(query);

      ResponseUtil.successWithPagination(
        res,
        tasks,
        total,
        query.limit!,
        query.offset!
      );
    } catch (error) {
      console.error('Get all tasks error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/tasks/:id
   * Get task by ID
   */
  getTaskById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      const task = await this.service.getTaskById(id);

      if (!task) {
        ResponseUtil.notFound(res, 'Task not found');
        return;
      }

      ResponseUtil.success(res, task);
    } catch (error) {
      console.error('Get task error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/tasks/status/:status
   * Get tasks by status
   */
  getTasksByStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { status } = req.params;

      const tasks = await this.service.getTasksByStatus(status);

      ResponseUtil.success(res, tasks);
    } catch (error) {
      console.error('Get tasks by status error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/tasks/developer/:developerId
   * Get tasks by developer
   */
  getTasksByDeveloper = async (req: Request, res: Response): Promise<void> => {
    try {
      const { developerId } = req.params;

      const tasks = await this.service.getTasksByDeveloper(developerId);

      ResponseUtil.success(res, tasks);
    } catch (error) {
      console.error('Get tasks by developer error:', error);
      if (error instanceof Error && error.message === 'Developer not found') {
        ResponseUtil.notFound(res, error.message);
      } else {
        ResponseUtil.internalError(res);
      }
    }
  };

  /**
   * GET /api/tasks/search
   * Search tasks by keyword
   */
  searchTasks = async (req: Request, res: Response): Promise<void> => {
    try {
      const keyword = req.query.query as string;

      if (!keyword) {
        ResponseUtil.badRequest(res, 'Search query is required');
        return;
      }

      const tasks = await this.service.searchTasks(keyword);

      ResponseUtil.success(res, tasks);
    } catch (error) {
      console.error('Search tasks error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/tasks/stats
   * Get task statistics
   */
  getTaskStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await this.service.getTaskStats();

      ResponseUtil.success(res, stats);
    } catch (error) {
      console.error('Get task stats error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * PUT /api/tasks/:id
   * Update task
   */
  updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const data: UpdateTaskDTO = req.body;

      const task = await this.service.updateTask(id, data);

      if (!task) {
        ResponseUtil.notFound(res, 'Task not found');
        return;
      }

      ResponseUtil.success(res, task, 'Task updated successfully');
    } catch (error) {
      console.error('Update task error:', error);
      if (error instanceof Error) {
        ResponseUtil.badRequest(res, error.message);
      } else {
        ResponseUtil.internalError(res);
      }
    }
  };

  /**
   * PUT /api/tasks/:id/assign
   * Assign task to developer
   */
  assignTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const data: AssignTaskDTO = req.body;

      if (!data.developerId) {
        ResponseUtil.badRequest(res, 'Developer ID is required');
        return;
      }

      const task = await this.service.assignTask(id, data);

      if (!task) {
        ResponseUtil.notFound(res, 'Task not found');
        return;
      }

      ResponseUtil.success(res, task, 'Task assigned successfully');
    } catch (error) {
      console.error('Assign task error:', error);
      if (error instanceof Error) {
        ResponseUtil.badRequest(res, error.message);
      } else {
        ResponseUtil.internalError(res);
      }
    }
  };

  /**
   * DELETE /api/tasks/:id
   * Delete task
   */
  deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      const task = await this.service.deleteTask(id);

      if (!task) {
        ResponseUtil.notFound(res, 'Task not found');
        return;
      }

      ResponseUtil.success(res, task, 'Task deleted successfully');
    } catch (error) {
      console.error('Delete task error:', error);
      ResponseUtil.internalError(res);
    }
  };
}

