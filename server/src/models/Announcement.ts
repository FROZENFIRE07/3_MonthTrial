import mongoose, { Document, Schema } from 'mongoose';

export interface IAnnouncement extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  content: string;
  targetBatches: mongoose.Types.ObjectId[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  expiresAt?: Date;
}

const announcementSchema = new Schema<IAnnouncement>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
    },
    targetBatches: [{
      type: Schema.Types.ObjectId,
      ref: 'Batch',
    }],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
    },
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for active announcements
announcementSchema.index({ createdAt: -1 });
announcementSchema.index({ targetBatches: 1 });

export const Announcement = mongoose.model<IAnnouncement>('Announcement', announcementSchema);
