// User types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'student';
  avatar?: string;
  studentId?: string;
}

// Batch types
export interface Batch {
  _id: string;
  name: string;
  description?: string;
  subjects: string[];
  schedule?: string;
  status: 'active' | 'inactive';
  studentCount?: number;
  createdAt: string;
  updatedAt: string;
}

// Student types
export interface Student {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  batchId: Batch | string;
  status: 'active' | 'inactive';
  enrollmentDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Attendance types
export interface Attendance {
  _id: string;
  studentId: Student | string;
  batchId: Batch | string;
  date: string;
  status: 'present' | 'absent';
  markedBy: string;
  createdAt: string;
}

export interface AttendanceRecord {
  studentId: string;
  status: 'present' | 'absent';
}

// Test types
export interface Test {
  _id: string;
  name: string;
  subject: string;
  batchId: Batch | string;
  totalMarks: number;
  date: string;
  createdBy: User | string;
  createdAt: string;
}

// Mark types
export interface Mark {
  _id: string;
  testId: Test | string;
  studentId: Student | string;
  marksObtained: number;
  rank?: number;
  remarks?: string;
  createdAt: string;
}

// Announcement types
export interface Announcement {
  _id: string;
  title: string;
  content: string;
  targetBatches: (Batch | string)[];
  createdBy: User | string;
  createdAt: string;
  expiresAt?: string;
}

// Analytics types
export interface DashboardStats {
  totalStudents: number;
  activeBatches: number;
  todayAttendance: number;
  averageMarks: number;
  latestTest: {
    name: string;
    subject: string;
    date: string;
  } | null;
}

export interface AttendanceTrend {
  date: string;
  percentage: number;
}

export interface MarksDistribution {
  range: string;
  count: number;
}

export interface SubjectPerformance {
  subject: string;
  average: number;
  testsCount: number;
}

export interface Insight {
  type: string;
  message: string;
  priority: 'success' | 'warning' | 'info';
}

export interface TopPerformer {
  studentId: string;
  name: string;
  batch: string;
  average: number;
  testsCount: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface StudentFormData {
  name: string;
  email: string;
  phone?: string;
  batchId: string;
  notes?: string;
  createAccount?: boolean;
}

export interface BatchFormData {
  name: string;
  description?: string;
  subjects: string[];
  schedule?: string;
}

export interface TestFormData {
  name: string;
  subject: string;
  batchId: string;
  totalMarks: number;
  date: string;
}
