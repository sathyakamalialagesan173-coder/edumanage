import * as mockApi from './mockApi';

export const attendanceService = {
  getAll: () => mockApi.listAttendance(),
  create: (payload) => mockApi.createAttendance(payload),
  update: (id, payload) => mockApi.updateAttendance(id, payload),
  remove: (id) => mockApi.deleteAttendance(id),
};

export default attendanceService;
