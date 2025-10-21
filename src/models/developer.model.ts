import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IDeveloperDocument extends Document {
  name: string;
  email: string;
  password: string;
  skills: string[];
  joinedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const DeveloperSchema = new Schema<IDeveloperDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    skills: {
      type: [String],
      default: []
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Index for faster email lookups (used in login)
DeveloperSchema.index({ email: 1 });

// Hash password before saving (only if password was modified)
DeveloperSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Method to compare passwords for authentication
DeveloperSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual field for id
DeveloperSchema.virtual('id').get(function (this: IDeveloperDocument) {
  return (this._id as mongoose.Types.ObjectId).toString();
});

// Ensure virtuals are included when converting to JSON
DeveloperSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret: any) => {
    delete ret._id;
    delete ret.password; // NEVER send password in response
    return ret;
  }
});

export const DeveloperModel = mongoose.model<IDeveloperDocument>('Developer', DeveloperSchema);

