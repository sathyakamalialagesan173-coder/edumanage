export const APP_NAME = 'EduManage';
export const APP_TAGLINE = 'College ERP Dashboard';

export const DEFAULT_DEPARTMENTS = [
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'Biomedical',
  'CSE',
  'IT',
  'AIDS',
  'CSBS',
];

export const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export const ACADEMIC_SESSIONS = ['2023-2024', '2024-2025', '2025-2026'];

export const FEE_STATUS = {
  PAID: 'Paid',
  PARTIALLY_PAID: 'Partially Paid',
  PENDING: 'Pending',
  OVERDUE: 'Overdue',
};

export const FEE_STATUS_OPTIONS = [
  FEE_STATUS.PAID,
  FEE_STATUS.PARTIALLY_PAID,
  FEE_STATUS.PENDING,
  FEE_STATUS.OVERDUE,
];

export const ATTENDANCE_STATUS = {
  PRESENT: 'Present',
  ABSENT: 'Absent',
};

export const ATTENDANCE_STATUS_OPTIONS = [ATTENDANCE_STATUS.PRESENT, ATTENDANCE_STATUS.ABSENT];

export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Students', path: '/students', icon: 'GraduationCap' },
  { label: 'Teachers', path: '/teachers', icon: 'Users' },
  { label: 'Attendance', path: '/attendance', icon: 'CalendarCheck' },
  { label: 'Fees', path: '/fees', icon: 'Wallet' },
  { label: 'Departments', path: '/departments', icon: 'Building2' },
];

export const STORAGE_KEYS = {
  AUTH: 'edumanage_auth',
};

export const DEMO_CREDENTIALS = {
  email: 'admin@edumanage.in',
  password: 'admin123',
};

export const INR_CURRENCY = 'INR';
