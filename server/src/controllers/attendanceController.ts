import { Response } from 'express';
import { Attendance, Student } from '../models/index.js';
import { AuthRequest } from '../middleware/index.js';
import mongoose from 'mongoose';

// Get attendance with filters
export const getAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, date, startDate, endDate, studentId } = req.query;

    const query: Record<string, unknown> = {};

    if (batchId) query.batchId = batchId;
    if (studentId) query.studentId = studentId;

    if (date) {
      const targetDate = new Date(date as string);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query.date = { $gte: targetDate, $lt: nextDay };
    } else if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string),
      };
    }

    const attendance = await Attendance.find(query)
      .populate('studentId', 'name email')
      .populate('batchId', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Mark attendance (bulk)
export const markAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date, batchId, attendance } = req.body;

    if (!date || !batchId || !attendance || !Array.isArray(attendance)) {
      res.status(400).json({
        success: false,
        message: 'Date, batchId, and attendance array are required',
      });
      return;
    }

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // Delete existing attendance for this date and batch
    await Attendance.deleteMany({
      batchId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
      },
    });

    // Create new attendance records
    const records = attendance.map((item: { studentId: string; status: string }) => ({
      studentId: item.studentId,
      batchId,
      date: targetDate,
      status: item.status,
      markedBy: req.user?._id,
    }));

    await Attendance.insertMany(records);

    res.status(200).json({
      success: true,
      message: 'Attendance marked successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get defaulters (students with low attendance)
export const getDefaulters = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, threshold = 75, days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    const matchStage: Record<string, unknown> = {
      date: { $gte: startDate },
    };
    if (batchId) matchStage.batchId = new mongoose.Types.ObjectId(batchId as string);

    const defaulters = await Attendance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$studentId',
          total: { $sum: 1 },
          present: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 1,
          total: 1,
          present: 1,
          percentage: {
            $multiply: [{ $divide: ['$present', '$total'] }, 100],
          },
        },
      },
      { $match: { percentage: { $lt: Number(threshold) } } },
      { $sort: { percentage: 1 } },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $lookup: {
          from: 'batches',
          localField: 'student.batchId',
          foreignField: '_id',
          as: 'batch',
        },
      },
      { $unwind: '$batch' },
      {
        $project: {
          studentId: '$_id',
          name: '$student.name',
          email: '$student.email',
          batch: '$batch.name',
          total: 1,
          present: 1,
          percentage: { $round: ['$percentage', 1] },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: defaulters,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get attendance statistics
export const getAttendanceStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    const matchStage: Record<string, unknown> = {
      date: { $gte: startDate },
    };
    if (batchId) matchStage.batchId = new mongoose.Types.ObjectId(batchId as string);

    const [dailyStats, overallStats] = await Promise.all([
      // Daily attendance trend
      Attendance.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            total: { $sum: 1 },
            present: {
              $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
            },
          },
        },
        {
          $project: {
            date: '$_id',
            total: 1,
            present: 1,
            percentage: {
              $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1],
            },
          },
        },
        { $sort: { date: 1 } },
      ]),
      // Overall stats
      Attendance.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            present: {
              $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const overall = overallStats[0] || { total: 0, present: 0 };

    res.status(200).json({
      success: true,
      data: {
        daily: dailyStats,
        overall: {
          total: overall.total,
          present: overall.present,
          percentage: overall.total > 0
            ? Math.round((overall.present / overall.total) * 100)
            : 0,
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
