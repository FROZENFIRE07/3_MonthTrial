import { Response } from 'express';
import { Batch, Student } from '../models/index.js';
import { AuthRequest } from '../middleware/index.js';

// Get all batches
export const getBatches = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.query;

    const query: Record<string, unknown> = {};
    if (status) query.status = status;

    const batches = await Batch.find(query).sort({ createdAt: -1 });

    // Get student count for each batch
    const batchesWithCount = await Promise.all(
      batches.map(async (batch) => {
        const studentCount = await Student.countDocuments({
          batchId: batch._id,
          status: 'active',
        });
        return {
          ...batch.toObject(),
          studentCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: batchesWithCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get single batch
export const getBatch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batch = await Batch.findById(req.params.id);

    if (!batch) {
      res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
      return;
    }

    const studentCount = await Student.countDocuments({
      batchId: batch._id,
      status: 'active',
    });

    res.status(200).json({
      success: true,
      data: {
        ...batch.toObject(),
        studentCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Create batch
export const createBatch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, subjects, schedule } = req.body;

    const batch = await Batch.create({
      name,
      description,
      subjects,
      schedule,
    });

    res.status(201).json({
      success: true,
      data: batch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Update batch
export const updateBatch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, subjects, schedule, status } = req.body;

    const batch = await Batch.findByIdAndUpdate(
      req.params.id,
      { name, description, subjects, schedule, status },
      { new: true, runValidators: true }
    );

    if (!batch) {
      res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: batch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Delete batch
export const deleteBatch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const batch = await Batch.findById(req.params.id);

    if (!batch) {
      res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
      return;
    }

    // Check if batch has students
    const studentCount = await Student.countDocuments({ batchId: batch._id });
    if (studentCount > 0) {
      res.status(400).json({
        success: false,
        message: 'Cannot delete batch with active students. Please reassign or delete students first.',
      });
      return;
    }

    await Batch.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Batch deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
