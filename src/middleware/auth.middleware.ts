import { Request, Response, NextFunction } from 'express';
import { JwtUtil, JwtPayload } from '../utils/jwt.util';
import { ResponseUtil } from '../utils/response.util';
import { DeveloperModel } from '../models/developer.model';

// Extend Express Request to include authenticated developer info
declare global {
  namespace Express {
    interface Request {
      developer?: JwtPayload;
    }
  }
}

/**
 * Authentication Middleware
 * Verifies JWT token and attaches developer info to request
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extract token from Authorization header
    const token = JwtUtil.extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      ResponseUtil.unauthorized(res, 'No token provided');
      return;
    }

    // Verify token
    const payload = JwtUtil.verifyToken(token);

    if (!payload) {
      ResponseUtil.unauthorized(res, 'Invalid or expired token');
      return;
    }

    // Verify developer still exists in database
    const developer = await DeveloperModel.findById(payload.developerId);

    if (!developer) {
      ResponseUtil.unauthorized(res, 'Developer not found');
      return;
    }

    // Attach developer info to request for use in controllers
    req.developer = payload;

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    ResponseUtil.unauthorized(res, 'Authentication failed');
  }
};

