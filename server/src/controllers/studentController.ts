import { Response } from 'express';
import { Student, User, Attendance, Mark } from '../models/index.js';
import { AuthRequest, generateToken } from '../middleware/index.js';
import mongoose from 'mongoose';

// Get all students
export const getStudents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { batch, status, search, page = 1, limit = 20 } = req.query;

    const query: Record<string, unknown> = {};

    if (batch) query.batchId = batch;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [students, total] = await Promise.all([
      Student.find(query)
        .populate('batchId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Student.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: students,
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

// Get single student
export const getStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id).populate('batchId', 'name subjects');

    if (!student) {
      res.status(404).json({
        success: false,
        message: 'Student not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Create student
export const createStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, phone, batchId, notes, createAccount = true } = req.body;

    // Check if email already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      res.status(400).json({
        success: false,
        message: 'Student with this email already exists',
      });
      return;
    }

    // Create student
    const student = await Student.create({
      name,
      email,
      phone,
      batchId,
      notes,
    });

    // Optionally create user account for student
    if (createAccount) {
      const defaultPassword = 'student123'; // In production, generate random password and send email
      await User.create({
        name,
        email,
        password: defaultPassword,
        role: 'student',
        studentId: student._id,
      });
    }

    const populatedStudent = await Student.findById(student._id).populate('batchId', 'name');

    res.status(201).json({
      success: true,
      data: populatedStudent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Update student
export const updateStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, phone, batchId, status, notes } = req.body;

    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404).json({
        success: false,
        message: 'Student not found',
      });
      return;
    }

    // Check if email is being changed and already exists
    if (email && email !== student.email) {
      const existingStudent = await Student.findOne({ email });
      if (existingStudent) {
        res.status(400).json({
          success: false,
          message: 'Student with this email already exists',
        });
        return;
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, batchId, status, notes },
      { new: true, runValidators: true }
    ).populate('batchId', 'name');

    // Update associated user if exists
    if (email && email !== student.email) {
      await User.findOneAndUpdate(
        { studentId: student._id },
        { email, name }
      );
    }

    res.status(200).json({
      success: true,
      data: updatedStudent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Delete student
export const deleteStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404).json({
        success: false,
        message: 'Student not found',
      });
      return;
    }

    // Delete associated data
    await Promise.all([
      User.deleteOne({ studentId: student._id }),
      Attendance.deleteMany({ studentId: student._id }),
      Mark.deleteMany({ studentId: student._id }),
      Student.findByIdAndDelete(req.params.id),
    ]);

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get student performance
export const getStudentPerformance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentId = new mongoose.Types.ObjectId(req.params.id);

    const [attendanceStats, marks] = await Promise.all([
      // Attendance stats
      Attendance.aggregate([
        { $match: { studentId } },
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
      // Marks history
      Mark.find({ studentId })
        .populate('testId', 'name subject totalMarks date')
        .sort({ createdAt: -1 }),
    ]);

    const attendance = attendanceStats[0] || { total: 0, present: 0 };
    const attendancePercentage = attendance.total > 0
      ? Math.round((attendance.present / attendance.total) * 100)
      : 0;

    // Group marks by subject
    const subjectPerformance = marks.reduce((acc: Record<string, { total: number; obtained: number; count: number }>, mark) => {
      const test = mark.testId as any;
      if (!test) return acc;

      const subject = test.subject;
      if (!acc[subject]) {
        acc[subject] = { total: 0, obtained: 0, count: 0 };
      }
      acc[subject].total += test.totalMarks;
      acc[subject].obtained += mark.marksObtained;
      acc[subject].count += 1;
      return acc;
    }, {});

    const subjectAverage = Object.entries(subjectPerformance).map(([subject, data]) => ({
      subject,
      average: Math.round((data.obtained / data.total) * 100),
      testsCount: data.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        attendance: {
          total: attendance.total,
          present: attendance.present,
          percentage: attendancePercentage,
        },
        marks,
        subjectPerformance: subjectAverage,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Get current student's own performance (for student panel)
export const getMyPerformance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Get studentId from the authenticated user
    const user = req.user;

    if (!user?.studentId) {
      res.status(403).json({
        success: false,
        message: 'Not authorized - no student profile linked',
      });
      return;
    }

    const studentId = new mongoose.Types.ObjectId(user.studentId.toString());

    const [attendanceStats, marks] = await Promise.all([
      // Attendance stats
      Attendance.aggregate([
        { $match: { studentId } },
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
      // Marks history
      Mark.find({ studentId })
        .populate('testId', 'name subject totalMarks date')
        .sort({ createdAt: -1 }),
    ]);

    const attendance = attendanceStats[0] || { total: 0, present: 0 };
    const attendancePercentage = attendance.total > 0
      ? Math.round((attendance.present / attendance.total) * 100)
      : 0;

    // Group marks by subject
    const subjectPerformance = marks.reduce((acc: Record<string, { total: number; obtained: number; count: number }>, mark) => {
      const test = mark.testId as any;
      if (!test) return acc;

      const subject = test.subject;
      if (!acc[subject]) {
        acc[subject] = { total: 0, obtained: 0, count: 0 };
      }
      acc[subject].total += test.totalMarks;
      acc[subject].obtained += mark.marksObtained;
      acc[subject].count += 1;
      return acc;
    }, {});

    const subjectAverage = Object.entries(subjectPerformance).map(([subject, data]) => ({
      subject,
      average: Math.round((data.obtained / data.total) * 100),
      testsCount: data.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        attendance: {
          total: attendance.total,
          present: attendance.present,
          percentage: attendancePercentage,
        },
        marks,
        subjectPerformance: subjectAverage,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
