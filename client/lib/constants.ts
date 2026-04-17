export const APP_NAME = 'CoachPro';

export const ROUTES = {
  // Auth
  LOGIN: '/login',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_STUDENTS: '/admin/students',
  ADMIN_ATTENDANCE: '/admin/attendance',
  ADMIN_TESTS: '/admin/tests',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_MONITOR: '/admin/monitor',

  // Student
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_PERFORMANCE: '/student/performance',
  STUDENT_ATTENDANCE: '/student/attendance',
  STUDENT_NOTICES: '/student/notices',
} as const;

export const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Computer Science',
] as const;

export const ATTENDANCE_THRESHOLD = 75; // percentage

export const CHART_COLORS = {
  primary: '#B07050',
  secondary: '#F0C8A0',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  gray: '#94a3b8',
} as const;

export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;
