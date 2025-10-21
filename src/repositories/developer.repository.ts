import { DeveloperModel, IDeveloperDocument } from '../models/developer.model';
import { CreateDeveloperDTO } from '../types/developer.types';

export class DeveloperRepository {
  /**
   * Create a new developer
   */
  async create(data: CreateDeveloperDTO): Promise<IDeveloperDocument> {
    const developer = new DeveloperModel(data);
    return await developer.save();
  }

  /**
   * Find developer by ID
   */
  async findById(id: string): Promise<IDeveloperDocument | null> {
    return await DeveloperModel.findById(id);
  }

  /**
   * Find developer by email
   */
  async findByEmail(email: string): Promise<IDeveloperDocument | null> {
    return await DeveloperModel.findOne({ email });
  }

  /**
   * Get all developers with pagination
   */
  async findAll(limit: number = 10, offset: number = 0): Promise<{
    developers: IDeveloperDocument[];
    total: number;
  }> {
    const [developers, total] = await Promise.all([
      DeveloperModel.find()
        .skip(offset)
        .limit(limit)
        .sort({ joinedAt: -1 }),
      DeveloperModel.countDocuments()
    ]);

    return { developers, total };
  }

  /**
   * Update developer by ID
   */
  async update(
    id: string,
    data: Partial<CreateDeveloperDTO>
  ): Promise<IDeveloperDocument | null> {
    return await DeveloperModel.findByIdAndUpdate(id, data, { new: true });
  }

  /**
   * Delete developer by ID
   */
  async delete(id: string): Promise<IDeveloperDocument | null> {
    return await DeveloperModel.findByIdAndDelete(id);
  }

  /**
   * Check if email already exists (for registration validation)
   */
  async emailExists(email: string): Promise<boolean> {
    const count = await DeveloperModel.countDocuments({ email });
    return count > 0;
  }
}

