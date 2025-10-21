import { TaskRepository } from '../repositories/task.repository';
import { DeveloperRepository } from '../repositories/developer.repository';
import { 
  CreateTaskDTO, 
  UpdateTaskDTO, 
  ITask,
  TaskListQuery,
  TaskStats,
  AssignTaskDTO
} from '../types/task.types';

export class TaskService {
  private taskRepository: TaskRepository;
  private developerRepository: DeveloperRepository;

  constructor() {
    this.taskRepository = new TaskRepository();
    this.developerRepository = new DeveloperRepository();
  }

  /**
   * Create a new task
   */
  async createTask(data: CreateTaskDTO): Promise<ITask> {
    // Validate assignedTo if provided
    if (data.assignedTo) {
      const developer = await this.developerRepository.findById(data.assignedTo);
      if (!developer) {
        throw new Error('Assigned developer not found');
      }
    }

    const task = await this.taskRepository.create(data);
    return this.mapTaskToResponse(task);
  }

  /**
   * Get task by ID
   */
  async getTaskById(id: string): Promise<ITask | null> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      return null;
    }
    return this.mapTaskToResponse(task);
  }

  /**
   * Get all tasks with filtering, search, and pagination
   */
  async getAllTasks(query: TaskListQuery): Promise<{
    tasks: ITask[];
    total: number;
  }> {
    const { tasks, total } = await this.taskRepository.findAll(query);
    
    const taskResponses = tasks.map(task => this.mapTaskToResponse(task));
    
    return { tasks: taskResponses, total };
  }

  /**
   * Get tasks by status
   */
  async getTasksByStatus(status: string): Promise<ITask[]> {
    const tasks = await this.taskRepository.findByStatus(status);
    return tasks.map(task => this.mapTaskToResponse(task));
  }

  /**
   * Get tasks by developer
   */
  async getTasksByDeveloper(developerId: string): Promise<ITask[]> {
    // Verify developer exists
    const developer = await this.developerRepository.findById(developerId);
    if (!developer) {
      throw new Error('Developer not found');
    }

    const tasks = await this.taskRepository.findByDeveloper(developerId);
    return tasks.map(task => this.mapTaskToResponse(task));
  }

  /**
   * Update task
   */
  async updateTask(id: string, data: UpdateTaskDTO): Promise<ITask | null> {
    // Validate assignedTo if provided
    if (data.assignedTo) {
      const developer = await this.developerRepository.findById(data.assignedTo);
      if (!developer) {
        throw new Error('Assigned developer not found');
      }
    }

    const task = await this.taskRepository.update(id, data);
    if (!task) {
      return null;
    }
    return this.mapTaskToResponse(task);
  }

  /**
   * Assign task to developer
   */
  async assignTask(taskId: string, data: AssignTaskDTO): Promise<ITask | null> {
    // Verify task exists
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    // Verify developer exists
    const developer = await this.developerRepository.findById(data.developerId);
    if (!developer) {
      throw new Error('Developer not found');
    }

    const updatedTask = await this.taskRepository.assignTask(taskId, data.developerId);
    if (!updatedTask) {
      return null;
    }
    return this.mapTaskToResponse(updatedTask);
  }

  /**
   * Delete task
   */
  async deleteTask(id: string): Promise<ITask | null> {
    const task = await this.taskRepository.delete(id);
    if (!task) {
      return null;
    }
    return this.mapTaskToResponse(task);
  }

  /**
   * Get task statistics
   */
  async getTaskStats(): Promise<TaskStats> {
    return await this.taskRepository.getStats();
  }

  /**
   * Search tasks by keyword
   */
  async searchTasks(keyword: string): Promise<ITask[]> {
    const tasks = await this.taskRepository.search(keyword);
    return tasks.map(task => this.mapTaskToResponse(task));
  }

  /**
   * Helper method to map task document to response object
   */
  private mapTaskToResponse(task: any): ITask {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      createdAt: task.createdAt,
      dueDate: task.dueDate,
      assignedTo: task.assignedTo ? task.assignedTo.toString() : undefined
    };
  }
}

