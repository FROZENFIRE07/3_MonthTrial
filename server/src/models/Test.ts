import mongoose, { Document, Schema } from 'mongoose';

export interface ITest extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  subject: string;
  batchId: mongoose.Types.ObjectId;
  totalMarks: number;
  date: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const testSchema = new Schema<ITest>(
  {
    name: {
      type: String,
      required: [true, 'Test name is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: 'Batch',
      required: [true, 'Batch is required'],
    },
    totalMarks: {
      type: Number,
      required: [true, 'Total marks is required'],
      min: 1,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for batch-based queries
testSchema.index({ batchId: 1, date: -1 });
testSchema.index({ subject: 1 });

export const Test = mongoose.model<ITest>('Test', testSchema);
