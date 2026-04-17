import mongoose, { Document, Schema } from 'mongoose';

export interface IMark extends Document {
  _id: mongoose.Types.ObjectId;
  testId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  marksObtained: number;
  rank?: number;
  remarks?: string;
  createdAt: Date;
}

const markSchema = new Schema<IMark>(
  {
    testId: {
      type: Schema.Types.ObjectId,
      ref: 'Test',
      required: [true, 'Test is required'],
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    marksObtained: {
      type: Number,
      required: [true, 'Marks obtained is required'],
      min: 0,
    },
    rank: {
      type: Number,
      min: 1,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for unique mark per student per test
markSchema.index({ testId: 1, studentId: 1 }, { unique: true });
// Index for test-based queries
markSchema.index({ testId: 1, marksObtained: -1 });

export const Mark = mongoose.model<IMark>('Mark', markSchema);
