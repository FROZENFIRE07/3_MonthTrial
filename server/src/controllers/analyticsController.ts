import { Response } from 'express';
import { Student, Batch, Attendance, Test, Mark } from '../models/index.js';
import { AuthRequest } from '../middleware/index.js';
import mongoose from 'mongoose';

// Get dashboard stats
export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalStudents,
      activeBatches,
      todayAttendance,
      latestTest,
    ] = await Promise.all([
      Student.countDocuments({ status: 'active' }),
      Batch.countDocuments({ status: 'active' }),
      Attendance.aggregate([
        { $match: { date: { $gte: today, $lt: tomorrow } } },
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
      Test.findOne().sort({ date: -1 }).populate('batchId', 'name'),
    ]);

    const attendance = todayAttendance[0] || { total: 0, present: 0 };
    const attendancePercentage = attendance.total > 0
      ? Math.round((attendance.present / attendance.total) * 100)
      : 0;

    // Get average marks from latest test
    let averageMarks = 0;
    if (latestTest) {
      const marksResult = await Mark.aggregate([
        { $match: { testId: latestTest._id } },
        { $group: { _id: null, avg: { $avg: '$marksObtained' } } },
      ]);
      if (marksResult[0]) {
        averageMarks = Math.round((marksResult[0].avg / latestTest.totalMarks) * 100);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        activeBatches,
        todayAttendance: attendancePercentage,
        averageMarks,
        latestTest: latestTest ? {
          name: latestTest.name,
          subject: latestTest.subject,
          date: latestTest.date,
        } : null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get attendance trend
export const getAttendanceTrend = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId, days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    const matchStage: Record<string, unknown> = {
      date: { $gte: startDate },
    };
    if (batchId) matchStage.batchId = new mongoose.Types.ObjectId(batchId as string);

    const trend = await Attendance.aggregate([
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
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1],
          },
        },
      },
      { $sort: { date: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: trend,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get marks distribution
export const getMarksDistribution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { testId } = req.query;

    if (!testId) {
      res.status(400).json({
        success: false,
        message: 'Test ID is required',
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

    // Create ranges based on total marks
    const ranges = [
      { min: 0, max: 40, label: '0-40%' },
      { min: 40, max: 60, label: '40-60%' },
      { min: 60, max: 80, label: '60-80%' },
      { min: 80, max: 100, label: '80-100%' },
    ];

    const distribution = await Promise.all(
      ranges.map(async (range) => {
        const minMarks = (range.min / 100) * test.totalMarks;
        const maxMarks = (range.max / 100) * test.totalMarks;

        const count = await Mark.countDocuments({
          testId: test._id,
          marksObtained: { $gte: minMarks, $lt: range.max === 100 ? maxMarks + 1 : maxMarks },
        });

        return {
          range: range.label,
          count,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: distribution,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get subject-wise performance
export const getSubjectPerformance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batchId } = req.query;

    const matchStage: Record<string, unknown> = {};
    if (batchId) matchStage.batchId = new mongoose.Types.ObjectId(batchId as string);

    const performance = await Test.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'marks',
          localField: '_id',
          foreignField: 'testId',
          as: 'marks',
        },
      },
      { $unwind: '$marks' },
      {
        $group: {
          _id: '$subject',
          totalMarks: { $sum: '$totalMarks' },
          obtainedMarks: { $sum: '$marks.marksObtained' },
          testsCount: { $addToSet: '$_id' },
        },
      },
      {
        $project: {
          subject: '$_id',
          average: {
            $round: [{ $multiply: [{ $divide: ['$obtainedMarks', '$totalMarks'] }, 100] }, 1],
          },
          testsCount: { $size: '$testsCount' },
        },
      },
      { $sort: { average: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: performance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get auto-generated insights
export const getInsights = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const insights: { type: string; message: string; priority: string }[] = [];

    // Check for students needing attention (low attendance or marks)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Low attendance students
    const lowAttendance = await Attendance.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: '$studentId',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        },
      },
      {
        $project: {
          percentage: { $multiply: [{ $divide: ['$present', '$total'] }, 100] },
        },
      },
      { $match: { percentage: { $lt: 75 } } },
    ]);

    if (lowAttendance.length > 0) {
      insights.push({
        type: 'attendance',
        message: `${lowAttendance.length} student${lowAttendance.length > 1 ? 's have' : ' has'} attendance below 75%`,
        priority: 'warning',
      });
    }

    // Get latest test performance
    const latestTest = await Test.findOne().sort({ date: -1 });
    if (latestTest) {
      const marks = await Mark.find({ testId: latestTest._id });
      const avgPercentage = marks.length > 0
        ? marks.reduce((sum, m) => sum + (m.marksObtained / latestTest.totalMarks) * 100, 0) / marks.length
        : 0;

      if (avgPercentage < 60) {
        insights.push({
          type: 'performance',
          message: `Average marks in ${latestTest.subject} test is ${Math.round(avgPercentage)}%`,
          priority: 'warning',
        });
      }

      // Top performers
      const topPerformers = marks.filter(m => (m.marksObtained / latestTest.totalMarks) * 100 >= 90);
      if (topPerformers.length > 0) {
        insights.push({
          type: 'achievement',
          message: `${topPerformers.length} student${topPerformers.length > 1 ? 's scored' : ' scored'} above 90% in latest test`,
          priority: 'success',
        });
      }
    }

    // Check for batch performance trends (compare recent tests)
    const recentTests = await Test.find().sort({ date: -1 }).limit(2);
    if (recentTests.length === 2) {
      const [current, previous] = recentTests;

      const [currentAvg, previousAvg] = await Promise.all([
        Mark.aggregate([
          { $match: { testId: current._id } },
          { $group: { _id: null, avg: { $avg: '$marksObtained' } } },
        ]),
        Mark.aggregate([
          { $match: { testId: previous._id } },
          { $group: { _id: null, avg: { $avg: '$marksObtained' } } },
        ]),
      ]);

      if (currentAvg[0] && previousAvg[0]) {
        const currentPct = (currentAvg[0].avg / current.totalMarks) * 100;
        const previousPct = (previousAvg[0].avg / previous.totalMarks) * 100;
        const diff = currentPct - previousPct;

        if (Math.abs(diff) >= 10) {
          insights.push({
            type: 'trend',
            message: `Average marks ${diff > 0 ? 'improved' : 'dropped'} by ${Math.abs(Math.round(diff))}% compared to previous test`,
            priority: diff > 0 ? 'success' : 'warning',
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      data: insights,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get top performers
export const getTopPerformers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { limit = 5 } = req.query;

    // Get students with highest average marks across all tests
    const topPerformers = await Mark.aggregate([
      {
        $lookup: {
          from: 'tests',
          localField: 'testId',
          foreignField: '_id',
          as: 'test',
        },
      },
      { $unwind: '$test' },
      {
        $group: {
          _id: '$studentId',
          totalMarks: { $sum: '$test.totalMarks' },
          obtainedMarks: { $sum: '$marksObtained' },
          testsCount: { $sum: 1 },
        },
      },
      {
        $project: {
          average: {
            $round: [{ $multiply: [{ $divide: ['$obtainedMarks', '$totalMarks'] }, 100] }, 1],
          },
          testsCount: 1,
        },
      },
      { $sort: { average: -1 } },
      { $limit: Number(limit) },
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
          batch: '$batch.name',
          average: 1,
          testsCount: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: topPerformers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
