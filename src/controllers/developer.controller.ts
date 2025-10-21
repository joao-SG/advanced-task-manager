import { Request, Response } from 'express';
import { DeveloperService } from '../services/developer.service';
import { ResponseUtil } from '../utils/response.util';
import { CreateDeveloperDTO, LoginDTO } from '../types/developer.types';

export class DeveloperController {
  private service: DeveloperService;

  constructor() {
    this.service = new DeveloperService();
  }

  /**
   * POST /api/auth/register
   * Register a new developer
   */
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const data: CreateDeveloperDTO = req.body;

      // Validation
      if (!data.name || !data.email || !data.password) {
        ResponseUtil.badRequest(res, 'Name, email, and password are required');
        return;
      }

      const result = await this.service.register(data);

      ResponseUtil.created(res, result, 'Developer registered successfully');
    } catch (error) {
      console.error('Register error:', error);
      if (error instanceof Error) {
        if (error.message === 'Email already registered') {
          ResponseUtil.conflict(res, error.message);
          return;
        }
        ResponseUtil.badRequest(res, error.message);
      } else {
        ResponseUtil.internalError(res);
      }
    }
  };

  /**
   * POST /api/auth/login
   * Login developer
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const data: LoginDTO = req.body;

      // Validation
      if (!data.email || !data.password) {
        ResponseUtil.badRequest(res, 'Email and password are required');
        return;
      }

      const result = await this.service.login(data);

      ResponseUtil.success(res, result, 'Login successful');
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof Error) {
        if (error.message === 'Invalid email or password') {
          ResponseUtil.unauthorized(res, error.message);
          return;
        }
      }
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/developers
   * Get all developers with pagination
   */
  getAllDevelopers = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const { developers, total } = await this.service.getAllDevelopers(limit, offset);

      ResponseUtil.successWithPagination(
        res,
        developers,
        total,
        limit,
        offset
      );
    } catch (error) {
      console.error('Get all developers error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/developers/:id
   * Get developer by ID
   */
  getDeveloperById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      const developer = await this.service.getDeveloperById(id);

      if (!developer) {
        ResponseUtil.notFound(res, 'Developer not found');
        return;
      }

      ResponseUtil.success(res, developer);
    } catch (error) {
      console.error('Get developer error:', error);
      ResponseUtil.internalError(res);
    }
  };

  /**
   * GET /api/auth/me
   * Get current authenticated developer
   */
  getCurrentDeveloper = async (req: Request, res: Response): Promise<void> => {
    try {
      // req.developer is set by auth middleware
      if (!req.developer) {
        ResponseUtil.unauthorized(res);
        return;
      }

      const developer = await this.service.getDeveloperById(req.developer.developerId);

      if (!developer) {
        ResponseUtil.notFound(res, 'Developer not found');
        return;
      }

      ResponseUtil.success(res, developer);
    } catch (error) {
      console.error('Get current developer error:', error);
      ResponseUtil.internalError(res);
    }
  };
}

