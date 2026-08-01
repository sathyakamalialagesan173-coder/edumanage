import { z } from 'zod';

/** Indian mobile number: exactly 10 digits, starts with 6/7/8/9. */
export const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number starting with 6-9');

export const emailSchema = z.string().min(1, 'Email is required').email('Enter a valid email address');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  rollNumber: z.string().min(1, 'Roll number is required'),
  email: emailSchema,
  phone: phoneSchema,
  address: z.string().min(3, 'Address is required'),
  parentName: z.string().min(2, 'Parent name is required'),
  parentContact: phoneSchema,
  department: z.string().min(1, 'Select a department'),
  year: z.string().min(1, 'Select a year'),
  attendancePercentage: z.coerce
    .number()
    .min(0, 'Attendance cannot be below 0')
    .max(100, 'Attendance cannot exceed 100'),
  feeStatus: z.string().min(1, 'Select a fee status'),
  totalFee: z.coerce.number().min(0, 'Total fee cannot be negative'),
  paidAmount: z.coerce.number().min(0, 'Paid amount cannot be negative'),
  dueDate: z.string().optional().or(z.literal('')),
});

export const teacherSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: emailSchema,
  subject: z.string().min(1, 'Subject is required'),
  experience: z.coerce.number().min(0, 'Experience cannot be negative').max(50, 'Experience seems too high'),
  contact: phoneSchema,
  department: z.string().min(1, 'Select a department'),
});

export const feeSchema = z.object({
  studentId: z.string().min(1, 'Select a student'),
  academicYear: z.string().min(1, 'Select an academic year'),
  totalFee: z.coerce.number().min(0, 'Total fee cannot be negative'),
  paidAmount: z.coerce.number().min(0, 'Paid amount cannot be negative'),
  dueDate: z.string().min(1, 'Due date is required'),
  status: z.string().min(1, 'Select a status'),
});

export const departmentSchema = z.object({
  name: z.string().min(2, 'Department name is required'),
  code: z.string().min(1, 'Department code is required'),
  hodName: z.string().min(2, 'HOD name is required'),
  description: z.string().optional().or(z.literal('')),
});

export const attendanceSchema = z.object({
  studentId: z.string().min(1, 'Select a student'),
  date: z.string().min(1, 'Date is required'),
  status: z.string().min(1, 'Select a status'),
});
