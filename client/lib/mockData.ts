// Mock data for demo mode — allows the app to run without a backend

export const DEMO_USERS = {
  admin: {
    id: 'demo-admin-001',
    name: 'Alex Sterling',
    email: 'admin@coachpro.com',
    role: 'admin' as const,
  },
  student: {
    id: 'demo-student-001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@coachpro.com',
    role: 'student' as const,
    studentId: 'demo-student-001',
  },
};

const DEMO_TOKEN = 'demo-jwt-token-for-local-development';

// ─── Batches ─────────────────────────────────────────
const batches = [
  { _id: 'b1', name: 'Batch Alpha', description: 'Advanced Science', subjects: ['Physics', 'Chemistry', 'Mathematics'], schedule: 'Mon/Wed/Fri 9-11 AM', status: 'active', studentCount: 32, createdAt: '2024-06-01T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 'b2', name: 'Batch Beta', description: 'Commerce Stream', subjects: ['Accounts', 'Economics', 'Business Studies'], schedule: 'Tue/Thu/Sat 2-4 PM', status: 'active', studentCount: 28, createdAt: '2024-07-15T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 'b3', name: 'Session Delta', description: 'Humanities & English', subjects: ['English', 'History', 'Political Science'], schedule: 'Mon/Wed/Fri 4-6 PM', status: 'active', studentCount: 24, createdAt: '2024-08-01T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 'b4', name: 'Batch Gamma', description: 'Foundation Course', subjects: ['Mathematics', 'Science', 'English'], schedule: 'Sat/Sun 10-1 PM', status: 'active', studentCount: 38, createdAt: '2024-05-01T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
];

// ─── Students ────────────────────────────────────────
const students = [
  { _id: 'demo-student-001', name: 'Aarav Sharma', email: 'aarav.sharma@coachpro.com', phone: '+91-98765-43210', batchId: batches[0], status: 'active', enrollmentDate: '2024-06-15T00:00:00Z', createdAt: '2024-06-15T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's2', name: 'Priya Patel', email: 'priya.patel@email.com', phone: '+91-98765-43211', batchId: batches[0], status: 'active', enrollmentDate: '2024-06-20T00:00:00Z', createdAt: '2024-06-20T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's3', name: 'Rohan Mehta', email: 'rohan.mehta@email.com', phone: '+91-98765-43212', batchId: batches[1], status: 'active', enrollmentDate: '2024-07-18T00:00:00Z', createdAt: '2024-07-18T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's4', name: 'Ananya Iyer', email: 'ananya.iyer@email.com', phone: '+91-98765-43213', batchId: batches[0], status: 'active', enrollmentDate: '2024-06-25T00:00:00Z', createdAt: '2024-06-25T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's5', name: 'Vikram Singh', email: 'vikram.singh@email.com', phone: '+91-98765-43214', batchId: batches[2], status: 'active', enrollmentDate: '2024-08-05T00:00:00Z', createdAt: '2024-08-05T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's6', name: 'Kavya Nair', email: 'kavya.nair@email.com', phone: '+91-98765-43215', batchId: batches[1], status: 'active', enrollmentDate: '2024-07-22T00:00:00Z', createdAt: '2024-07-22T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's7', name: 'Arjun Reddy', email: 'arjun.reddy@email.com', phone: '+91-98765-43216', batchId: batches[3], status: 'active', enrollmentDate: '2024-05-10T00:00:00Z', createdAt: '2024-05-10T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's8', name: 'Sneha Gupta', email: 'sneha.gupta@email.com', phone: '+91-98765-43217', batchId: batches[2], status: 'active', enrollmentDate: '2024-08-12T00:00:00Z', createdAt: '2024-08-12T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
  { _id: 's9', name: 'Aditya Kumar', email: 'aditya.kumar@email.com', phone: '+91-98765-43218', batchId: batches[3], status: 'inactive', enrollmentDate: '2024-05-15T00:00:00Z', createdAt: '2024-05-15T00:00:00Z', updatedAt: '2024-09-01T00:00:00Z' },
  { _id: 's10', name: 'Ishita Joshi', email: 'ishita.joshi@email.com', phone: '+91-98765-43219', batchId: batches[0], status: 'active', enrollmentDate: '2024-07-01T00:00:00Z', createdAt: '2024-07-01T00:00:00Z', updatedAt: '2024-10-01T00:00:00Z' },
];

// ─── Tests ───────────────────────────────────────────
const tests = [
  { _id: 't1', name: 'Mid-Term Physics', subject: 'Physics', batchId: batches[0], totalMarks: 100, date: '2024-09-15T00:00:00Z', createdBy: DEMO_USERS.admin.id, createdAt: '2024-09-10T00:00:00Z' },
  { _id: 't2', name: 'Chemistry Unit Test', subject: 'Chemistry', batchId: batches[0], totalMarks: 50, date: '2024-09-22T00:00:00Z', createdBy: DEMO_USERS.admin.id, createdAt: '2024-09-18T00:00:00Z' },
  { _id: 't3', name: 'Mathematics Quiz', subject: 'Mathematics', batchId: batches[0], totalMarks: 30, date: '2024-10-01T00:00:00Z', createdBy: DEMO_USERS.admin.id, createdAt: '2024-09-28T00:00:00Z' },
  { _id: 't4', name: 'Accounts Final', subject: 'Accounts', batchId: batches[1], totalMarks: 100, date: '2024-09-20T00:00:00Z', createdBy: DEMO_USERS.admin.id, createdAt: '2024-09-15T00:00:00Z' },
  { _id: 't5', name: 'Economics Essay', subject: 'Economics', batchId: batches[1], totalMarks: 50, date: '2024-10-05T00:00:00Z', createdBy: DEMO_USERS.admin.id, createdAt: '2024-10-01T00:00:00Z' },
  { _id: 't6', name: 'English Comprehension', subject: 'English', batchId: batches[2], totalMarks: 50, date: '2024-10-08T00:00:00Z', createdBy: DEMO_USERS.admin.id, createdAt: '2024-10-05T00:00:00Z' },
];

// ─── Attendance Trend (last 14 days) ─────────────────
function generateTrendData(days: number) {
  const data = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split('T')[0],
      percentage: Math.round(78 + Math.random() * 18), // 78-96%
    });
  }
  return data;
}

// ─── Dashboard Stats ─────────────────────────────────
const dashboardStats = {
  totalStudents: 1240,
  activeBatches: 42,
  todayAttendance: 94,
  averageMarks: 72,
  latestTest: {
    name: 'Mathematics Quiz',
    subject: 'Mathematics',
    date: '2024-10-01T00:00:00Z',
  },
};

// ─── Top Performers ──────────────────────────────────
const topPerformers = [
  { studentId: 'demo-student-001', name: 'Aarav Sharma', batch: 'Batch Alpha', average: 94, testsCount: 6 },
  { studentId: 's2', name: 'Priya Patel', batch: 'Batch Alpha', average: 91, testsCount: 6 },
  { studentId: 's4', name: 'Ananya Iyer', batch: 'Batch Alpha', average: 88, testsCount: 5 },
  { studentId: 's7', name: 'Arjun Reddy', batch: 'Batch Gamma', average: 85, testsCount: 4 },
  { studentId: 's6', name: 'Kavya Nair', batch: 'Batch Beta', average: 82, testsCount: 5 },
];

// ─── Insights ────────────────────────────────────────
const insights = [
  { type: 'growth', message: 'Student enrollment grew 12% this month. Batch Alpha is at full capacity.', priority: 'success' as const },
  { type: 'attendance', message: '3 students in Batch Beta have attendance below 75%. Consider reaching out to parents.', priority: 'warning' as const },
  { type: 'performance', message: 'Physics average marks improved by 8% after the remedial sessions.', priority: 'info' as const },
];

// ─── Subject Performance ─────────────────────────────
const subjectPerformance = [
  { subject: 'Physics', average: 78, testsCount: 4 },
  { subject: 'Chemistry', average: 72, testsCount: 3 },
  { subject: 'Mathematics', average: 85, testsCount: 5 },
  { subject: 'English', average: 81, testsCount: 3 },
  { subject: 'Accounts', average: 69, testsCount: 2 },
  { subject: 'Economics', average: 74, testsCount: 2 },
];

// ─── Marks Distribution ──────────────────────────────
const marksDistribution = [
  { range: '0-20', count: 2 },
  { range: '21-40', count: 5 },
  { range: '41-60', count: 12 },
  { range: '61-80', count: 18 },
  { range: '81-100', count: 8 },
];

// ─── Attendance Stats ────────────────────────────────
const attendanceStats = {
  overall: { total: 4200, present: 3948, percentage: 94 },
};

// ─── Attendance Records ──────────────────────────────
function generateAttendanceRecords(batchId?: string) {
  const now = new Date();
  const records: any[] = [];
  const filteredStudents = batchId
    ? students.filter((s) => (typeof s.batchId === 'object' ? s.batchId._id : s.batchId) === batchId)
    : students.filter((s) => s.status === 'active');

  for (let i = 0; i < 7; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    filteredStudents.forEach((student) => {
      records.push({
        _id: `att-${student._id}-${i}`,
        studentId: student,
        batchId: student.batchId,
        date: date.toISOString().split('T')[0],
        status: Math.random() > 0.12 ? 'present' : 'absent',
        markedBy: DEMO_USERS.admin.id,
        createdAt: date.toISOString(),
      });
    });
  }
  return records;
}

// ─── Defaulters ──────────────────────────────────────
const defaulters = [
  { student: students[8], attendancePercentage: 58, totalClasses: 40, present: 23 },
  { student: students[2], attendancePercentage: 68, totalClasses: 40, present: 27 },
];

// ─── Student Performance Data ────────────────────────
const studentPerformance = {
  tests: [
    { test: tests[0], marksObtained: 87, totalMarks: 100, rank: 2, percentage: 87 },
    { test: tests[1], marksObtained: 42, totalMarks: 50, rank: 1, percentage: 84 },
    { test: tests[2], marksObtained: 28, totalMarks: 30, rank: 1, percentage: 93 },
  ],
  overall: {
    average: 88,
    rank: 1,
    totalTests: 3,
    highestScore: 93,
    lowestScore: 84,
  },
  attendance: {
    total: 45,
    present: 42,
    percentage: 93,
  },
};

// ─── Mock API response builder ───────────────────────
function ok<T>(data: T) {
  return { success: true, data };
}

function paginated<T>(data: T[], page = 1, limit = 10) {
  return {
    success: true,
    data: data.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total: data.length, pages: Math.ceil(data.length / limit) },
  };
}

// ─── Route matcher ───────────────────────────────────
export function getMockResponse(endpoint: string, method: string, _body?: any): any {
  // Auth
  if (endpoint === '/auth/login' && method === 'POST') {
    return ok({ token: DEMO_TOKEN, user: DEMO_USERS.admin });
  }
  if (endpoint === '/auth/me') {
    // Check stored role to return correct user
    const storedRole = typeof window !== 'undefined' ? localStorage.getItem('demo-role') : null;
    return ok(storedRole === 'student' ? DEMO_USERS.student : DEMO_USERS.admin);
  }
  if (endpoint === '/auth/logout') {
    return { success: true, message: 'Logged out' };
  }

  // Dashboard
  if (endpoint === '/analytics/dashboard') return ok(dashboardStats);
  if (endpoint.startsWith('/analytics/attendance-trend')) return ok(generateTrendData(14));
  if (endpoint === '/analytics/insights') return ok(insights);
  if (endpoint.startsWith('/analytics/top-performers')) return ok(topPerformers);
  if (endpoint.startsWith('/analytics/subject-performance')) return ok(subjectPerformance);
  if (endpoint.startsWith('/analytics/marks-distribution')) return ok(marksDistribution);

  // Batches
  if (endpoint.match(/^\/batches\??/) && method === 'GET') return ok(batches);
  if (endpoint.match(/^\/batches\/\w+$/) && method === 'GET') {
    const id = endpoint.split('/').pop();
    return ok(batches.find((b) => b._id === id) || batches[0]);
  }

  // Students
  if (endpoint.startsWith('/students/me/performance')) return ok(studentPerformance);
  if (endpoint.match(/^\/students\/[\w-]+\/performance$/)) return ok(studentPerformance);
  if (endpoint.match(/^\/students\/[\w-]+$/) && method === 'GET') {
    const id = endpoint.split('/').pop();
    return ok(students.find((s) => s._id === id) || students[0]);
  }
  if (endpoint.startsWith('/students') && method === 'GET') return paginated(students);

  // Attendance
  if (endpoint.startsWith('/attendance/stats')) return ok(attendanceStats);
  if (endpoint.startsWith('/attendance/defaulters')) return ok(defaulters);
  if (endpoint === '/attendance/mark' && method === 'POST') return { success: true, message: 'Attendance marked (demo mode)' };
  if (endpoint.startsWith('/attendance')) return ok(generateAttendanceRecords());

  // Tests
  if (endpoint.match(/^\/tests\/\w+\/results$/)) {
    const testId = endpoint.split('/')[2];
    const test = tests.find((t) => t._id === testId) || tests[0];
    return ok({
      test,
      results: students.slice(0, 5).map((s, i) => ({
        _id: `mark-${s._id}`,
        studentId: s,
        testId: test,
        marksObtained: Math.round(60 + Math.random() * 35),
        rank: i + 1,
        createdAt: test.createdAt,
      })),
    });
  }
  if (endpoint.match(/^\/tests\/\w+\/marks$/) && method === 'POST') {
    return { success: true, message: 'Marks entered (demo mode)' };
  }
  if (endpoint.match(/^\/tests\/\w+$/) && method === 'GET') {
    const id = endpoint.split('/').pop();
    return ok(tests.find((t) => t._id === id) || tests[0]);
  }
  if (endpoint.startsWith('/tests') && method === 'GET') return ok(tests);

  // Fallback
  return ok(null);
}
