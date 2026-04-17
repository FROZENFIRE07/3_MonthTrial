import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User, Batch, Student, Attendance, Test, Mark, Announcement } from '../models/index.js';

const seedData = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seed...\n');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Batch.deleteMany({}),
      Student.deleteMany({}),
      Attendance.deleteMany({}),
      Test.deleteMany({}),
      Mark.deleteMany({}),
      Announcement.deleteMany({}),
    ]);
    console.log('✓ Cleared existing data');

    // Create admin user (password will be hashed by the User model pre-save hook)
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@coachpro.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('✓ Created admin user: admin@coachpro.com / admin123');

    // Create batches
    const batches = await Batch.create([
      {
        name: 'Morning Batch',
        description: 'Batch for JEE preparation - Morning session',
        subjects: ['Mathematics', 'Physics', 'Chemistry'],
        schedule: 'Mon-Sat, 6:00 AM - 9:00 AM',
        status: 'active',
      },
      {
        name: 'Evening Batch',
        description: 'Batch for NEET preparation - Evening session',
        subjects: ['Physics', 'Chemistry', 'Biology'],
        schedule: 'Mon-Sat, 5:00 PM - 8:00 PM',
        status: 'active',
      },
    ]);
    console.log('✓ Created 2 batches');

    // Student names for realistic data
    const studentNames = [
      'Aarav Sharma', 'Vivaan Patel', 'Aditya Kumar', 'Vihaan Singh', 'Arjun Reddy',
      'Sai Teja', 'Reyansh Gupta', 'Ayaan Khan', 'Krishna Iyer', 'Ishaan Joshi',
      'Ananya Mehta', 'Diya Verma', 'Priya Nair', 'Kavya Rao', 'Aisha Ahmed',
    ];

    // Create students
    const students: mongoose.Document[] = [];
    for (let i = 0; i < studentNames.length; i++) {
      const name = studentNames[i];
      const email = name.toLowerCase().replace(' ', '.') + '@student.coachpro.com';
      const batchId = i < 8 ? batches[0]._id : batches[1]._id;

      const student = await Student.create({
        name,
        email,
        phone: `98${Math.floor(10000000 + Math.random() * 90000000)}`,
        batchId,
        status: 'active',
        enrollmentDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
      });
      students.push(student);

      // Create user account for student (password will be hashed by the User model pre-save hook)
      await User.create({
        name,
        email,
        password: 'student123',
        role: 'student',
        studentId: student._id,
      });
    }
    console.log('✓ Created 15 students with user accounts (password: student123)');

    // Create attendance for last 30 days
    const attendanceRecords: {
      studentId: mongoose.Types.ObjectId;
      batchId: mongoose.Types.ObjectId;
      date: Date;
      status: string;
      markedBy: mongoose.Types.ObjectId;
    }[] = [];
    const today = new Date();

    for (let day = 0; day < 30; day++) {
      const date = new Date(today);
      date.setDate(date.getDate() - day);
      date.setHours(0, 0, 0, 0);

      // Skip Sundays
      if (date.getDay() === 0) continue;

      for (const student of students) {
        // 85% attendance rate with some variation
        const isPresent = Math.random() < 0.85;
        attendanceRecords.push({
          studentId: (student as any)._id,
          batchId: (student as any).batchId,
          date,
          status: isPresent ? 'present' : 'absent',
          markedBy: admin._id,
        });
      }
    }
    await Attendance.insertMany(attendanceRecords);
    console.log(`✓ Created ${attendanceRecords.length} attendance records (30 days)`);

    // Create tests
    const tests = await Test.create([
      {
        name: 'Mathematics Unit Test 1',
        subject: 'Mathematics',
        batchId: batches[0]._id,
        totalMarks: 100,
        date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
      },
      {
        name: 'Physics Weekly Test',
        subject: 'Physics',
        batchId: batches[0]._id,
        totalMarks: 50,
        date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
      },
      {
        name: 'Chemistry Practice Test',
        subject: 'Chemistry',
        batchId: batches[0]._id,
        totalMarks: 75,
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
      },
      {
        name: 'Biology Chapter Test',
        subject: 'Biology',
        batchId: batches[1]._id,
        totalMarks: 80,
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
      },
      {
        name: 'Physics Final Test',
        subject: 'Physics',
        batchId: batches[1]._id,
        totalMarks: 100,
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
      },
    ]);
    console.log('✓ Created 5 tests');

    // Create marks for each test
    for (const test of tests) {
      const batchStudents = students.filter(
        (s: any) => s.batchId.toString() === test.batchId.toString()
      );

      const marks = batchStudents.map((student: any) => {
        // Generate realistic marks (normal distribution around 70%)
        const baseScore = 0.7 + (Math.random() - 0.5) * 0.4;
        const marksObtained = Math.round(baseScore * test.totalMarks);
        return {
          testId: test._id,
          studentId: student._id,
          marksObtained: Math.max(0, Math.min(test.totalMarks, marksObtained)),
        };
      });

      // Sort by marks and assign ranks
      marks.sort((a, b) => b.marksObtained - a.marksObtained);
      let rank = 0;
      let prevMarks = -1;
      marks.forEach((mark, index) => {
        if (mark.marksObtained !== prevMarks) {
          rank = index + 1;
          prevMarks = mark.marksObtained;
        }
        (mark as any).rank = rank;
      });

      await Mark.insertMany(marks);
    }
    console.log('✓ Created marks for all tests with rankings');

    // Create announcements
    await Announcement.create([
      {
        title: 'Exam Schedule Released',
        content: 'The mid-term examination schedule has been released. Please check the notice board for detailed timings. All students are required to report 30 minutes before their exam.',
        targetBatches: [batches[0]._id, batches[1]._id],
        createdBy: admin._id,
      },
      {
        title: 'Holiday Notice',
        content: 'The coaching center will remain closed on account of Holi festival. Classes will resume from the following Monday.',
        targetBatches: [batches[0]._id, batches[1]._id],
        createdBy: admin._id,
      },
      {
        title: 'Extra Doubt Session',
        content: 'An extra doubt clearing session for Mathematics will be held this Saturday. All Morning Batch students are encouraged to attend.',
        targetBatches: [batches[0]._id],
        createdBy: admin._id,
      },
    ]);
    console.log('✓ Created 3 announcements');

    console.log('\n════════════════════════════════════════════');
    console.log('✅ Database seeded successfully!');
    console.log('════════════════════════════════════════════');
    console.log('\n📧 Admin Login:');
    console.log('   Email: admin@coachpro.com');
    console.log('   Password: admin123');
    console.log('\n📧 Student Login (any student):');
    console.log('   Email: aarav.sharma@student.coachpro.com');
    console.log('   Password: student123');
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();
