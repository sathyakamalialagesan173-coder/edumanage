import * as mockApi from './mockApi';

export const departmentService = {
  getAll: () => mockApi.listDepartments(),
  create: (payload) => mockApi.createDepartment(payload),
  update: (id, payload) => mockApi.updateDepartment(id, payload),
  remove: (id) => mockApi.deleteDepartment(id),
};

export default departmentService;
