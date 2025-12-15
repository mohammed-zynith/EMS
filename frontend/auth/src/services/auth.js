import api from './api';

export const authService = {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  // Admin-only: Register employee with all details
  async registerEmployee(employeeData) {
    const response = await api.post('/auth/register/employee', employeeData);
    return response.data;
  },

  // Get all employees (admin only)
  async getEmployees() {
    const response = await api.get('/employees');
    return response.data;
  },

  // Get employee by ID
  async getEmployeeById(employeeId) {
    const response = await api.get(`/employees/${employeeId}`);
    return response.data;
  },

  // Update employee
  async updateEmployee(employeeId, employeeData) {
    const response = await api.put(`/employees/${employeeId}`, employeeData);
    return response.data;
  },

  // Delete employee
  async deleteEmployee(employeeId) {
    const response = await api.delete(`/employees/${employeeId}`);
    return response.data;
  },
  async getEmployeesForSalary() {
    const response = await api.get('/salaries/employees');
    return response.data;
  },

  // Get employee details by ID
  async getEmployeeDetails(employeeId) {
    const response = await api.get(`/salaries/employee/${employeeId}`);
    return response.data;
  },

  // Create salary record
  async createSalary(salaryData) {
    const response = await api.post('/salaries', salaryData);
    return response.data;
  },

  // Get all salary records
  async getSalaries() {
    const response = await api.get('/salaries');
    return response.data;
  },

  // Get salary by ID
  async getSalaryById(salaryId) {
    const response = await api.get(`/salaries/${salaryId}`);
    return response.data;
  },

  // Update salary record
  async updateSalary(salaryId, salaryData) {
    const response = await api.put(`/salaries/${salaryId}`, salaryData);
    return response.data;
  },

  // Delete salary record
  async deleteSalary(salaryId) {
    const response = await api.delete(`/salaries/${salaryId}`);
    return response.data;
  },

  // Generate payslip
  async generatePayslip(salaryId) {
    const response = await api.post(`/salaries/${salaryId}/generate-payslip`);
    return response.data;
  },

  // Get payslips for employee
  async getEmployeePayslips(employeeId) {
    const response = await api.get(`/salaries/payslips/${employeeId}`);
    return response.data;
  },

  // Download payslip PDF
  async downloadPayslip(payslipId) {
    const response = await api.get(`/salaries/payslip/${payslipId}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getToken() {
    return localStorage.getItem('token');
  },

  async verifyToken() {
    try {
      const response = await api.post('/auth/verify');
      return response.data;
    } catch (error) {
      this.logout();
      throw error;
    }
  }
};