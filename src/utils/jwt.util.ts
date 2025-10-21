import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';

export interface JwtPayload {
  developerId: string;
  email: string;
}

export class JwtUtil {
  /**
   * Generate a JWT token for a developer
   * @param developerId - The developer's unique ID
   * @param email - The developer's email
   * @returns JWT token string
   */
  static generateToken(developerId: string, email: string): string {
    const payload: JwtPayload = {
      developerId,
      email
    };

    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn
    } as SignOptions);
  }

  /**
   * Verify and decode a JWT token
   * @param token - JWT token string
   * @returns Decoded payload or null if invalid
   */
  static verifyToken(token: string): JwtPayload | null {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }

  /**
   * Extract token from Authorization header
   * @param authHeader - Authorization header value (e.g., "Bearer <token>")
   * @returns Token string or null
   */
  static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) {
      return null;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }
}

