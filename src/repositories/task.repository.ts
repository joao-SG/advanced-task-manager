import { TaskModel, ITaskDocument } from '../models/task.model';
import { 
  CreateTaskDTO, 
  UpdateTaskDTO, 
  TaskListQuery,
  TaskStats,
  TaskStatus,
  TaskPriority,
  TaskWithDeveloper
} from '../types/task.types';

export class TaskRepository {
  /**
   * Create a new task
   */
  async create(data: CreateTaskDTO): Promise<ITaskDocument> {
    const task = new TaskModel(data);
    return await task.save();
  }

  /**
   * Find task by ID
   */
  async findById(id: string): Promise<ITaskDocument | null> {
    return await TaskModel.findById(id).populate('assignedTo', 'name email skills');
  }

  /**
   * Get all tasks with advanced filtering, search, and pagination
   */
  async findAll(query: TaskListQuery): Promise<{
    tasks: ITaskDocument[];
    total: number;
  }> {
    const {
      limit = 10,
      offset = 0,
      status,
      priority,
      assignedTo,
      search
    } = query;

    // Build filter object
    const filter: any = {};

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    // Text search on title and description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const [tasks, total] = await Promise.all([
      TaskModel.find(filter)
        .populate('assignedTo', 'name email skills')
        .skip(offset)
        .limit(limit)
        .sort({ createdAt: -1 }),
      TaskModel.countDocuments(filter)
    ]);

    return { tasks, total };
  }

  /**
   * Find tasks by status
   */
  async findByStatus(status: string): Promise<ITaskDocument[]> {
    return await TaskModel.find({ status })
      .populate('assignedTo', 'name email skills')
      .sort({ createdAt: -1 });
  }

  /**
   * Find tasks by developer ID
   */
  async findByDeveloper(developerId: string): Promise<ITaskDocument[]> {
    return await TaskModel.find({ assignedTo: developerId })
      .populate('assignedTo', 'name email skills')
      .sort({ createdAt: -1 });
  }

  /**
   * Update task by ID
   */
  async update(id: string, data: UpdateTaskDTO): Promise<ITaskDocument | null> {
    return await TaskModel.findByIdAndUpdate(id, data, { 
      new: true,
      runValidators: true 
    }).populate('assignedTo', 'name email skills');
  }

  /**
   * Assign task to developer
   */
  async assignTask(taskId: string, developerId: string): Promise<ITaskDocument | null> {
    return await TaskModel.findByIdAndUpdate(
      taskId,
      { assignedTo: developerId },
      { new: true }
    ).populate('assignedTo', 'name email skills');
  }

  /**
   * Unassign task from developer
   */
  async unassignTask(taskId: string): Promise<ITaskDocument | null> {
    return await TaskModel.findByIdAndUpdate(
      taskId,
      { $unset: { assignedTo: "" } },
      { new: true }
    );
  }

  /**
   * Delete task by ID
   */
  async delete(id: string): Promise<ITaskDocument | null> {
    return await TaskModel.findByIdAndDelete(id);
  }

  /**
   * Get task statistics
   */
  async getStats(): Promise<TaskStats> {
    const [
      total,
      todo,
      inProgress,
      done,
      cancelled,
      lowPriority,
      mediumPriority,
      highPriority,
      urgentPriority,
      assigned,
      unassigned
    ] = await Promise.all([
      TaskModel.countDocuments(),
      TaskModel.countDocuments({ status: TaskStatus.TODO }),
      TaskModel.countDocuments({ status: TaskStatus.IN_PROGRESS }),
      TaskModel.countDocuments({ status: TaskStatus.DONE }),
      TaskModel.countDocuments({ status: TaskStatus.CANCELLED }),
      TaskModel.countDocuments({ priority: TaskPriority.LOW }),
      TaskModel.countDocuments({ priority: TaskPriority.MEDIUM }),
      TaskModel.countDocuments({ priority: TaskPriority.HIGH }),
      TaskModel.countDocuments({ priority: TaskPriority.URGENT }),
      TaskModel.countDocuments({ assignedTo: { $exists: true, $ne: null } }),
      TaskModel.countDocuments({ $or: [
        { assignedTo: { $exists: false } },
        { assignedTo: null }
      ]})
    ]);

    return {
      total,
      todo,
      inProgress,
      done,
      cancelled,
      byPriority: {
        low: lowPriority,
        medium: mediumPriority,
        high: highPriority,
        urgent: urgentPriority
      },
      assigned,
      unassigned
    };
  }

  /**
   * Search tasks by keyword (using text index)
   */
  async search(keyword: string): Promise<ITaskDocument[]> {
    return await TaskModel.find(
      { $text: { $search: keyword } },
      { score: { $meta: 'textScore' } }
    )
      .populate('assignedTo', 'name email skills')
      .sort({ score: { $meta: 'textScore' } });
  }
}

