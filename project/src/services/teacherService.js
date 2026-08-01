import * as mockApi from './mockApi';

export const teacherService = {
  getAll: () => mockApi.listTeachers(),
  create: (payload) => mockApi.createTeacher(payload),
  update: (id, payload) => mockApi.updateTeacher(id, payload),
  remove: (id) => mockApi.deleteTeacher(id),
};

export default teacherService;
