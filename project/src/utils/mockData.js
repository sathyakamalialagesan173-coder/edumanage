import { DEFAULT_DEPARTMENTS, ACADEMIC_YEARS, ACADEMIC_SESSIONS, FEE_STATUS, ATTENDANCE_STATUS } from './constants';

/* ------------------------------------------------------------------ */
/* Deterministic PRNG so the dataset is stable across reloads.        */
/* ------------------------------------------------------------------ */
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20240518);
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const intBetween = (min, max) => Math.floor(rng() * (max - min + 1)) + min;

/* ------------------------------------------------------------------ */
/* Name pools                                                          */
/* ------------------------------------------------------------------ */
const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
  'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Pari', 'Anika', 'Navya', 'Kiara', 'Myra', 'Ira',
  'Rahul', 'Priya', 'Karthik', 'Meera', 'Rohan', 'Sneha', 'Kavya', 'Arnav', 'Tanvi', 'Nikhil',
  'Pooja', 'Manish', 'Divya', 'Sanjay', 'Nisha', 'Ramesh', 'Lakshmi', 'Suresh', 'Bhavya', 'Gaurav',
];
const LAST_NAMES = [
  'Sharma', 'Verma', 'Iyer', 'Nair', 'Reddy', 'Gupta', 'Patel', 'Singh', 'Rao', 'Menon',
  'Pillai', 'Naidu', 'Joshi', 'Mehta', 'Das', 'Bose', 'Banerjee', 'Chowdhury', 'Mishra', 'Kapoor',
];
const SUBJECTS = [
  'Engineering Mathematics', 'Data Structures', 'Thermodynamics', 'Circuit Theory',
  'Fluid Mechanics', 'Structural Analysis', 'Digital Signal Processing', 'Operating Systems',
  'Machine Learning', 'Computer Networks', 'VLSI Design', 'Biomedical Instrumentation',
];
const HOD_FIRST = ['Dr. Suresh', 'Dr. Lakshmi', 'Dr. Ramesh', 'Dr. Anjali', 'Dr. Mohan', 'Dr. Geetha'];
const HOD_LAST = ['Krishnan', 'Subramanian', 'Reddy', 'Menon', 'Bose', 'Chandrasekaran'];

const DEPT_CODES = {
  ECE: 'ECE', EEE: 'EEE', Mechanical: 'MEC', Civil: 'CIV', Biomedical: 'BME',
  CSE: 'CSE', IT: 'IT', AIDS: 'AID', CSBS: 'CSB',
};

const DEPT_DESCRIPTIONS = {
  ECE: 'Electronics & Communication Engineering — VLSI, signal processing and wireless systems.',
  EEE: 'Electrical & Electronics Engineering — power systems, machines and control.',
  Mechanical: 'Mechanical Engineering — thermal, design and manufacturing.',
  Civil: 'Civil Engineering — structural, geotechnical and transportation.',
  Biomedical: 'Biomedical Engineering — medical instrumentation and imaging.',
  CSE: 'Computer Science & Engineering — algorithms, AI and software systems.',
  IT: 'Information Technology — networks, cloud and data engineering.',
  AIDS: 'Artificial Intelligence & Data Science — ML, analytics and intelligent systems.',
  CSBS: 'Computer Science & Business Systems — computing with enterprise management.',
};

/* ------------------------------------------------------------------ */
/* Departments                                                         */
/* ------------------------------------------------------------------ */
export const seedDepartments = DEFAULT_DEPARTMENTS.map((name, idx) => ({
  id: `dept-${idx + 1}`,
  name,
  code: DEPT_CODES[name] || name.slice(0, 3).toUpperCase(),
  hodName: `${pick(HOD_FIRST)} ${pick(HOD_LAST)}`,
  totalStudents: intBetween(40, 120),
  totalTeachers: intBetween(8, 22),
  description: DEPT_DESCRIPTIONS[name] || `${name} department`,
  enabled: true,
  createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
}));

/* ------------------------------------------------------------------ */
/* Students                                                            */
/* ------------------------------------------------------------------ */
function makePhone() {
  const start = pick(['6', '7', '8', '9']);
  let rest = '';
  for (let i = 0; i < 9; i++) rest += intBetween(0, 9);
  return start + rest;
}

const FEE_TOTALS = [45000, 55000, 75000, 85000, 125000, 150000];

function buildStudents(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const dept = pick(DEFAULT_DEPARTMENTS);
    const year = pick(ACADEMIC_YEARS);
    const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    const totalFee = pick(FEE_TOTALS);
    const roll = `${DEPT_CODES[dept] || 'GEN'}${intBetween(2021, 2025)}${String(intBetween(1, 999)).padStart(3, '0')}`;
    const attendance = intBetween(62, 99);
    const paid = rng() > 0.4 ? intBetween(0, totalFee) : totalFee;
    let status;
    if (paid >= totalFee) status = FEE_STATUS.PAID;
    else if (paid > 0) status = FEE_STATUS.PARTIALLY_PAID;
    else status = rng() > 0.5 ? FEE_STATUS.PENDING : FEE_STATUS.OVERDUE;
    const due = new Date();
    due.setDate(due.getDate() + intBetween(-40, 90));
    list.push({
      id: `stu-${i + 1}`,
      name,
      rollNumber: roll,
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@student.edu.in`,
      phone: makePhone(),
      address: `${intBetween(1, 99)}, ${pick(['Anna Nagar', 'T Nagar', 'Adyar', 'Velachery', 'KK Nagar', 'Besant Nagar'])}, Chennai, Tamil Nadu`,
      parentName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      parentContact: makePhone(),
      department: dept,
      year,
      attendancePercentage: attendance,
      feeStatus: status,
      totalFee,
      paidAmount: paid,
      pendingAmount: totalFee - paid,
      dueDate: due.toISOString().slice(0, 10),
    });
  }
  return list;
}
export const seedStudents = buildStudents(48);

/* ------------------------------------------------------------------ */
/* Teachers                                                            */
/* ------------------------------------------------------------------ */
function buildTeachers(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    list.push({
      id: `tch-${i + 1}`,
      name,
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@college.edu.in`,
      subject: pick(SUBJECTS),
      experience: intBetween(1, 28),
      contact: makePhone(),
      department: pick(DEFAULT_DEPARTMENTS),
    });
  }
  return list;
}
export const seedTeachers = buildTeachers(22);

/* ------------------------------------------------------------------ */
/* Fees                                                                */
/* ------------------------------------------------------------------ */
export const seedFees = seedStudents.map((s, i) => ({
  id: `fee-${i + 1}`,
  studentId: s.id,
  studentName: s.name,
  rollNumber: s.rollNumber,
  department: s.department,
  academicYear: pick(ACADEMIC_SESSIONS),
  totalFee: s.totalFee,
  paidAmount: s.paidAmount,
  pendingAmount: s.pendingAmount,
  dueDate: s.dueDate,
  status: s.feeStatus,
}));

/* ------------------------------------------------------------------ */
/* Attendance                                                          */
/* ------------------------------------------------------------------ */
function buildAttendance() {
  const list = [];
  const today = new Date();
  // For each student, generate ~12 days of recent attendance.
  seedStudents.forEach((s, si) => {
    for (let d = 0; d < 12; d++) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      const present = rng() > 0.18; // ~82% present baseline
      list.push({
        id: `att-${si + 1}-${d}`,
        studentId: s.id,
        studentName: s.name,
        rollNumber: s.rollNumber,
        department: s.department,
        year: s.year,
        date: date.toISOString().slice(0, 10),
        status: present ? ATTENDANCE_STATUS.PRESENT : ATTENDANCE_STATUS.ABSENT,
      });
    }
  });
  return list;
}
export const seedAttendance = buildAttendance();

/* ------------------------------------------------------------------ */
/* Monthly attendance analytics (overall + department-wise)            */
/* ------------------------------------------------------------------ */
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const monthlyAttendanceOverall = MONTH_LABELS.map((month) => ({
  month,
  percentage: intBetween(82, 96),
}));

export const monthlyAttendanceByDepartment = DEFAULT_DEPARTMENTS.map((dept) => ({
  department: dept,
  data: MONTH_LABELS.map((month) => ({
    month,
    percentage: intBetween(78, 97),
  })),
}));

/* ------------------------------------------------------------------ */
/* Dashboard quick stats                                               */
/* ------------------------------------------------------------------ */
export const dashboardStats = {
  totalStudents: seedStudents.length,
  totalTeachers: seedTeachers.length,
  presentToday: seedStudents.filter((s) => s.attendancePercentage >= 75).length,
  absentToday: seedStudents.filter((s) => s.attendancePercentage < 75).length,
  totalFeeCollection: seedFees.reduce((sum, f) => sum + f.paidAmount, 0),
  pendingFees: seedFees.reduce((sum, f) => sum + f.pendingAmount, 0),
};

export const departmentFeeSummary = DEFAULT_DEPARTMENTS.map((dept) => {
  const deptFees = seedFees.filter((f) => f.department === dept);
  return {
    department: dept,
    collected: deptFees.reduce((sum, f) => sum + f.paidAmount, 0),
    pending: deptFees.reduce((sum, f) => sum + f.pendingAmount, 0),
  };
});
