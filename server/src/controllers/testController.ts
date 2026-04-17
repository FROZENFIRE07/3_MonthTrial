import { Response } from 'express';
import { Test, Mark, Student } from '../models/index.js';
import { AuthRequest } from '../middleware/index.js';

// Get all tests
export const getTests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, subject, page = 1, limit = 20 } = req.query;

    const query: Record<string, unknown> = {};
    if (batchId) query.batchId = batchId;
    if (subject) query.subject = subject;

    const skip = (Number(page) - 1) * Number(limit);

    const [tests, total] = await Promise.all([
      Test.find(query)
        .populate('batchId', 'name')
        .populate('createdBy', 'name')
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Test.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: tests,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get single test
export const getTest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const test = await Test.findById(req.params.id)
      .populate('batchId', 'name')
      .populate('createdBy', 'name');

    if (!test) {
      res.status(404).json({
        success: false,
        message: 'Test not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: test,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Create test
export const createTest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, subject, batchId, totalMarks, date } = req.body;

    const test = await Test.create({
      name,
      subject,
      batchId,
      totalMarks,
      date,
      createdBy: req.user?._id,
    });

    const populatedTest = await Test.findById(test._id)
      .populate('batchId', 'name')
      .populate('createdBy', 'name');

    res.status(201).json({
      success: true,
      data: populatedTest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Update test
export const updateTest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, subject, totalMarks, date } = req.body;

    const test = await Test.findByIdAndUpdate(
      req.params.id,
      { name, subject, totalMarks, date },
      { new: true, runValidators: true }
    )
      .populate('batchId', 'name')
      .populate('createdBy', 'name');

    if (!test) {
      res.status(404).json({
        success: false,
        message: 'Test not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: test,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Delete test
export const deleteTest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const test = await Test.findById(req.params.id);

    if (!test) {
      res.status(404).json({
        success: false,
        message: 'Test not found',
      });
      return;
    }

    // Delete associated marks
    await Promise.all([
      Mark.deleteMany({ testId: test._id }),
      Test.findByIdAndDelete(req.params.id),
    ]);

    res.status(200).json({
      success: true,
      message: 'Test deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Enter marks (bulk)
export const enterMarks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const testId = req.params.id;
    const { marks } = req.body;

    if (!marks || !Array.isArray(marks)) {
      res.status(400).json({
        success: false,
        message: 'Marks array is required',
      });
      return;
    }

    const test = await Test.findById(testId);
    if (!test) {
      res.status(404).json({
        success: false,
        message: 'Test not found',
      });
      return;
    }

    // Validate marks don't exceed total
    const invalidMarks = marks.filter((m: { marksObtained: number }) =>
      m.marksObtained > test.totalMarks || m.marksObtained < 0
    );
    if (invalidMarks.length > 0) {
      res.status(400).json({
        success: false,
        message: `Marks must be between 0 and ${test.totalMarks}`,
      });
      return;
    }

    // Upsert marks
    const bulkOps = marks.map((m: { studentId: string; marksObtained: number; remarks?: string }) => ({
      updateOne: {
        filter: { testId, studentId: m.studentId },
        update: { $set: { marksObtained: m.marksObtained, remarks: m.remarks } },
        upsert: true,
      },
    }));

    await Mark.bulkWrite(bulkOps);

    // Calculate ranks
    const allMarks = await Mark.find({ testId }).sort({ marksObtained: -1 });

    let rank = 0;
    let prevMarks = -1;
    const rankUpdates = allMarks.map((mark, index) => {
      if (mark.marksObtained !== prevMarks) {
        rank = index + 1;
        prevMarks = mark.marksObtained;
      }
      return {
        updateOne: {
          filter: { _id: mark._id },
          update: { $set: { rank } },
        },
      };
    });

    await Mark.bulkWrite(rankUpdates);

    res.status(200).json({
      success: true,
      message: 'Marks entered successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get test results with ranks
export const getTestResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const testId = req.params.id;

    const test = await Test.findById(testId)
      .populate('batchId', 'name');

    if (!test) {
      res.status(404).json({
        success: false,
        message: 'Test not found',
      });
      return;
    }

    const marks = await Mark.find({ testId })
      .populate('studentId', 'name email')
      .sort({ rank: 1 });

    // Calculate statistics
    const marksObtained = marks.map((m) => m.marksObtained);
    const total = marksObtained.length;
    const average = total > 0
      ? Math.round(marksObtained.reduce((a, b) => a + b, 0) / total)
      : 0;
    const highest = total > 0 ? Math.max(...marksObtained) : 0;
    const lowest = total > 0 ? Math.min(...marksObtained) : 0;

    res.status(200).json({
      success: true,
      data: {
        test,
        marks,
        stats: {
          total,
          average,
          highest,
          lowest,
          averagePercentage: Math.round((average / test.totalMarks) * 100),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
