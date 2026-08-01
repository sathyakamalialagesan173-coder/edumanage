import * as mockApi from './mockApi';

export const feeService = {
  getAll: () => mockApi.listFees(),
  create: (payload) => mockApi.createFee(payload),
  update: (id, payload) => mockApi.updateFee(id, payload),
  remove: (id) => mockApi.deleteFee(id),
};

export default feeService;
