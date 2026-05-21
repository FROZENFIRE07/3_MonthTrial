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
  primary: '#0056d2',
  secondary: '#b2c5ff',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ba1a1a',
  gray: '#737785',
  tertiary: '#822800',
} as const;

export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// Keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  COMMAND_PALETTE: { key: 'k', meta: true, label: '⌘K', description: 'Open command palette' },
  SEARCH: { key: '/', meta: false, label: '/', description: 'Focus search' },
  TOGGLE_SIDEBAR: { key: 'b', meta: true, label: '⌘B', description: 'Toggle sidebar' },
  NEW_ITEM: { key: 'n', meta: true, label: '⌘N', description: 'New item' },
  ESCAPE: { key: 'Escape', meta: false, label: 'Esc', description: 'Close / Cancel' },
  GO_DASHBOARD: { key: '1', meta: true, label: '⌘1', description: 'Go to Home' },
  GO_STUDENTS: { key: '2', meta: true, label: '⌘2', description: 'Go to Students' },
  GO_ATTENDANCE: { key: '3', meta: true, label: '⌘3', description: 'Go to Attendance' },
  GO_TESTS: { key: '4', meta: true, label: '⌘4', description: 'Go to Tests' },
  GO_ANALYTICS: { key: '5', meta: true, label: '⌘5', description: 'Go to Analytics' },
  TOGGLE_THEME: { key: 'j', meta: true, label: '⌘J', description: 'Toggle dark mode' },
} as const;
