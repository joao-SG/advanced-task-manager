import mongoose, { Schema, Document } from 'mongoose';
import { TaskStatus, TaskPriority } from '../types/task.types';

export interface ITaskDocument extends Document {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: Date;
  dueDate?: Date;
  assignedTo?: mongoose.Types.ObjectId; // Reference to Developer
}

const TaskSchema = new Schema<ITaskDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    status: {
      type: String,
      enum: Object.values(TaskStatus),
      default: TaskStatus.TODO,
      required: true
    },
    priority: {
      type: String,
      enum: Object.values(TaskPriority),
      default: TaskPriority.MEDIUM,
      required: true
    },
    dueDate: {
      type: Date,
      required: false
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'Developer', // Reference to Developer model
      required: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Add indexes for better query performance
TaskSchema.index({ status: 1 });
TaskSchema.index({ priority: 1 });
TaskSchema.index({ createdAt: -1 });
TaskSchema.index({ assignedTo: 1 }); // For filtering by developer

// Compound index for common queries
TaskSchema.index({ status: 1, priority: 1 });

// Text index for search functionality
TaskSchema.index({ title: 'text', description: 'text' });

// Virtual field to get id as string
TaskSchema.virtual('id').get(function (this: ITaskDocument) {
  return (this._id as mongoose.Types.ObjectId).toString();
});

// Ensure virtuals are included when converting to JSON
TaskSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret: any) => {
    delete ret._id;
    // Convert assignedTo ObjectId to string
    if (ret.assignedTo) {
      ret.assignedTo = ret.assignedTo.toString();
    }
    return ret;
  }
});

export const TaskModel = mongoose.model<ITaskDocument>('Task', TaskSchema);

