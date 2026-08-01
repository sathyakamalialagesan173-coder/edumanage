/**
 * In-memory mock backend that simulates a REST API with latency.
 * Service files call these helpers; swapping to a real backend only
 * requires replacing the bodies of the service files with axios calls.
 */
import {
  seedStudents,
  seedTeachers,
  seedDepartments,
  seedFees,
  seedAttendance,
  monthlyAttendanceOverall,
  monthlyAttendanceByDepartment,
  dashboardStats,
  departmentFeeSummary,
} from '@/utils/mockData';

const LATENCY = 350;
const delay = (ms = LATENCY) => new Promise((res) => setTimeout(res, ms));

// Mutable in-memory stores (cloned so callers can't mutate the seeds).
let students = JSON.parse(JSON.stringify(seedStudents));
let teachers = JSON.parse(JSON.stringify(seedTeachers));
let departments = JSON.parse(JSON.stringify(seedDepartments));
let fees = JSON.parse(JSON.stringify(seedFees));
let attendance = JSON.parse(JSON.stringify(seedAttendance));

const uid = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
const clone = (v) => JSON.parse(JSON.stringify(v));

/* ----------------------------- Students ----------------------------- */
export async function listStudents() {
  await delay();
  return clone(students);
}
export async function getStudent(id) {
  await delay();
  const s = students.find((x) => x.id === id);
  if (!s) throw { message: 'Student not found', status: 404 };
  return clone(s);
}
export async function createStudent(payload) {
  await delay();
  const pending = Math.max(0, (payload.totalFee || 0) - (payload.paidAmount || 0));
  const record = { id: uid('stu'), pendingAmount: pending, ...payload };
  students.unshift(record);
  return clone(record);
}
export async function updateStudent(id, payload) {
  await delay();
  const idx = students.findIndex((x) => x.id === id);
  if (idx === -1) throw { message: 'Student not found', status: 404 };
  const pending = Math.max(0, (payload.totalFee || 0) - (payload.paidAmount || 0));
  students[idx] = { ...students[idx], ...payload, id, pendingAmount: pending };
  return clone(students[idx]);
}
export async function deleteStudent(id) {
  await delay();
  students = students.filter((x) => x.id !== id);
  fees = fees.filter((f) => f.studentId !== id);
  attendance = attendance.filter((a) => a.studentId !== id);
  return { success: true };
}

/* ----------------------------- Teachers ---------------------------- */
export async function listTeachers() {
  await delay();
  return clone(teachers);
}
export async function createTeacher(payload) {
  await delay();
  const record = { id: uid('tch'), ...payload };
  teachers.unshift(record);
  return clone(record);
}
export async function updateTeacher(id, payload) {
  await delay();
  const idx = teachers.findIndex((x) => x.id === id);
  if (idx === -1) throw { message: 'Teacher not found', status: 404 };
  teachers[idx] = { ...teachers[idx], ...payload, id };
  return clone(teachers[idx]);
}
export async function deleteTeacher(id) {
  await delay();
  teachers = teachers.filter((x) => x.id !== id);
  return { success: true };
}

/* --------------------------- Departments --------------------------- */
export async function listDepartments() {
  await delay();
  return clone(departments);
}
export async function createDepartment(payload) {
  await delay();
  const record = {
    id: uid('dept'),
    totalStudents: 0,
    totalTeachers: 0,
    enabled: true,
    createdAt: new Date().toISOString(),
    ...payload,
  };
  departments.push(record);
  return clone(record);
}
export async function updateDepartment(id, payload) {
  await delay();
  const idx = departments.findIndex((x) => x.id === id);
  if (idx === -1) throw { message: 'Department not found', status: 404 };
  departments[idx] = { ...departments[idx], ...payload, id };
  return clone(departments[idx]);
}
export async function deleteDepartment(id) {
  await delay();
  departments = departments.filter((x) => x.id !== id);
  return { success: true };
}

/* ------------------------------ Fees ------------------------------- */
export async function listFees() {
  await delay();
  return clone(fees);
}
export async function createFee(payload) {
  await delay();
  const pending = Math.max(0, (payload.totalFee || 0) - (payload.paidAmount || 0));
  const record = { id: uid('fee'), pendingAmount: pending, ...payload };
  fees.unshift(record);
  return clone(record);
}
export async function updateFee(id, payload) {
  await delay();
  const idx = fees.findIndex((x) => x.id === id);
  if (idx === -1) throw { message: 'Fee record not found', status: 404 };
  const pending = Math.max(0, (payload.totalFee || 0) - (payload.paidAmount || 0));
  fees[idx] = { ...fees[idx], ...payload, id, pendingAmount: pending };
  return clone(fees[idx]);
}
export async function deleteFee(id) {
  await delay();
  fees = fees.filter((x) => x.id !== id);
  return { success: true };
}

/* ---------------------------- Attendance --------------------------- */
export async function listAttendance() {
  await delay();
  return clone(attendance);
}
export async function createAttendance(payload) {
  await delay();
  const record = { id: uid('att'), ...payload };
  attendance.unshift(record);
  return clone(record);
}
export async function updateAttendance(id, payload) {
  await delay();
  const idx = attendance.findIndex((x) => x.id === id);
  if (idx === -1) throw { message: 'Attendance record not found', status: 404 };
  attendance[idx] = { ...attendance[idx], ...payload, id };
  return clone(attendance[idx]);
}
export async function deleteAttendance(id) {
  await delay();
  attendance = attendance.filter((x) => x.id !== id);
  return { success: true };
}

/* --------------------------- Analytics ----------------------------- */
export async function getDashboardStats() {
  await delay(200);
  return clone(dashboardStats);
}
export async function getMonthlyAttendance() {
  await delay(200);
  return clone(monthlyAttendanceOverall);
}
export async function getDepartmentWiseAttendance() {
  await delay(200);
  return clone(monthlyAttendanceByDepartment);
}
export async function getDepartmentFeeSummary() {
  await delay(200);
  return clone(departmentFeeSummary);
}
