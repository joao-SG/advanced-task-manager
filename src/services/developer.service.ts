import { DeveloperRepository } from '../repositories/developer.repository';
import { CreateDeveloperDTO, LoginDTO, DeveloperResponse } from '../types/developer.types';
import { JwtUtil } from '../utils/jwt.util';

export class DeveloperService {
  private repository: DeveloperRepository;

  constructor() {
    this.repository = new DeveloperRepository();
  }

  /**
   * Register a new developer
   * @throws Error if email already exists
   */
  async register(data: CreateDeveloperDTO): Promise<{
    token: string;
    developer: DeveloperResponse;
  }> {
    // Check if email already exists
    const emailExists = await this.repository.emailExists(data.email);
    if (emailExists) {
      throw new Error('Email already registered');
    }

    // Validate password length
    if (data.password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    // Create developer (password will be hashed by model pre-save hook)
    const developer = await this.repository.create(data);

    // Generate JWT token
    const token = JwtUtil.generateToken(developer.id, developer.email);

    // Return response without password
    const developerResponse: DeveloperResponse = {
      id: developer.id,
      name: developer.name,
      email: developer.email,
      skills: developer.skills,
      joinedAt: developer.joinedAt
    };

    return { token, developer: developerResponse };
  }

  /**
   * Login developer
   * @throws Error if credentials are invalid
   */
  async login(data: LoginDTO): Promise<{
    token: string;
    developer: DeveloperResponse;
  }> {
    // Find developer by email
    const developer = await this.repository.findByEmail(data.email);
    if (!developer) {
      throw new Error('Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await developer.comparePassword(data.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = JwtUtil.generateToken(developer.id, developer.email);

    // Return response without password
    const developerResponse: DeveloperResponse = {
      id: developer.id,
      name: developer.name,
      email: developer.email,
      skills: developer.skills,
      joinedAt: developer.joinedAt
    };

    return { token, developer: developerResponse };
  }

  /**
   * Get developer by ID
   */
  async getDeveloperById(id: string): Promise<DeveloperResponse | null> {
    const developer = await this.repository.findById(id);
    if (!developer) {
      return null;
    }

    return {
      id: developer.id,
      name: developer.name,
      email: developer.email,
      skills: developer.skills,
      joinedAt: developer.joinedAt
    };
  }

  /**
   * Get all developers with pagination
   */
  async getAllDevelopers(limit: number = 10, offset: number = 0): Promise<{
    developers: DeveloperResponse[];
    total: number;
  }> {
    const { developers, total } = await this.repository.findAll(limit, offset);

    const developerResponses: DeveloperResponse[] = developers.map(dev => ({
      id: dev.id,
      name: dev.name,
      email: dev.email,
      skills: dev.skills,
      joinedAt: dev.joinedAt
    }));

    return { developers: developerResponses, total };
  }
}

