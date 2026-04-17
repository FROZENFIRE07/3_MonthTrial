import mongoose, { Document, Schema } from 'mongoose';

export interface IBatch extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  subjects: string[];
  schedule?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const batchSchema = new Schema<IBatch>(
  {
    name: {
      type: String,
      required: [true, 'Batch name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    subjects: [{
      type: String,
      trim: true,
    }],
    schedule: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

export const Batch = mongoose.model<IBatch>('Batch', batchSchema);
