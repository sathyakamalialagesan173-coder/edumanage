import * as mockApi from './mockApi';

/**
 * Student service. Currently backed by the in-memory mock API.
 * To go live, replace each helper body with an `api` call, e.g.:
 *   return api.get('/students');
 */
export const studentService = {
  getAll: () => mockApi.listStudents(),
  getById: (id) => mockApi.getStudent(id),
  create: (payload) => mockApi.createStudent(payload),
  update: (id, payload) => mockApi.updateStudent(id, payload),
  remove: (id) => mockApi.deleteStudent(id),
};

export default studentService;
