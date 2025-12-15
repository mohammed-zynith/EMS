import React, { useState, useEffect } from 'react';
import { authService } from '../services/auth';

const SalaryManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [employeeDetails, setEmployeeDetails] = useState(null);
  const [showSalaryForm, setShowSalaryForm] = useState(false);
  const [showPayslipsModal, setShowPayslipsModal] = useState(false);
  const [selectedEmployeePayslips, setSelectedEmployeePayslips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingSalary, setEditingSalary] = useState(null);
  const [payslipStatus, setPayslipStatus] = useState({}); // Track payslip generation status
  const [formData, setFormData] = useState({
    employeeId: '',
    month: '',
    year: new Date().getFullYear(),
    basicSalary: '',
    paidDays: 0,
    lopDays: 0,
    earnings: [{ type: 'Basic Salary', amount: 11000 }],
    deductions: [{ type: 'Tax', amount: 0 }]
  });

  useEffect(() => {
    loadEmployees();
    loadSalaries();
  }, []);

  useEffect(() => {
    // Check payslip status for each salary when salaries are loaded
    if (salaries.length > 0) {
      checkPayslipStatus();
    }
  }, [salaries]);

  const loadEmployees = async () => {
    try {
      const data = await authService.getEmployeesForSalary();
      setEmployees(data.employees);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadSalaries = async () => {
    setLoading(true);
    try {
      const data = await authService.getSalaries();
      setSalaries(data.salaries);
    } catch (error) {
      console.error('Error loading salaries:', error);
    } finally {
      setLoading(false);
    }
  };

    const checkPayslipStatus = async () => {
    const status = {};
    
    for (const salary of salaries) {
      try {
        const payslipsData = await salaryService.getEmployeePayslips(salary.employeeId);
        const hasPayslipForThisMonth = payslipsData.payslips.some(
          payslip => payslip.month === salary.month || payslip.year === salary.year
        );
        
        status[salary._id] = {
          hasPayslip: hasPayslipForThisMonth,
          canGenerate: !hasPayslipForThisMonth
        };
      } catch (error) {
        console.error(`Error checking payslip status for ${salary.employeeId}:`, error);
        status[salary._id] = {
          hasPayslip: false,
          canGenerate: true
        };
      }
    }
    
    setPayslipStatus(status);
  };

  const handleEmployeeSelect = async (employeeId) => {
    setSelectedEmployee(employeeId);
    setFormData(prev => ({ ...prev, employeeId }));

    if (employeeId) {
      try {
        const data = await authService.getEmployeeDetails(employeeId);
        setEmployeeDetails(data.employee);
        // Auto-fill basic salary based on designation (you can modify this logic)
        const basicSalary = getBasicSalaryByDesignation(data.employee.designation);
        setFormData(prev => ({ ...prev, basicSalary }));
      } catch (error) {
        console.error('Error loading employee details:', error);
      }
    } else {
      setEmployeeDetails(null);
    }
  };

  const getBasicSalaryByDesignation = (designation) => {
    const salaryMap = {
      'Senior Developer': 8500,
      'Junior Developer': 6500,
      'Project Manager': 7200,
      'UI/UX Designer': 6000,
      'HR Manager': 5500
    };
    return salaryMap[designation] || 5000;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEarningChange = (index, field, value) => {
    const updatedEarnings = [...formData.earnings];
    updatedEarnings[index][field] = field === 'amount' ? parseFloat(value) || 0 : value;
    setFormData(prev => ({ ...prev, earnings: updatedEarnings }));
  };

  const handleDeductionChange = (index, field, value) => {
    const updatedDeductions = [...formData.deductions];
    updatedDeductions[index][field] = field === 'amount' ? parseFloat(value) || 0 : value;
    setFormData(prev => ({ ...prev, deductions: updatedDeductions }));
  };

  const addEarning = () => {
    setFormData(prev => ({
      ...prev,
      earnings: [...prev.earnings, { type: 'Bonus', amount: 0 }]
    }));
  };

  const removeEarning = (index) => {
    setFormData(prev => ({
      ...prev,
      earnings: prev.earnings.filter((_, i) => i !== index)
    }));
  };

  const addDeduction = () => {
    setFormData(prev => ({
      ...prev,
      deductions: [...prev.deductions, { type: 'Insurance', amount: 0 }]
    }));
  };

  const removeDeduction = (index) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingSalary) {
        // Update existing salary
        await authService.updateSalary(editingSalary._id, formData);
        alert('Salary record updated successfully!');
      } else {
        // Create new salary
        await authService.createSalary(formData);
        alert('Salary record created successfully!');
      }
      
      setShowSalaryForm(false);
      resetForm();
      loadSalaries();
    } catch (error) {
      alert(error.response?.data?.message || `Error ${editingSalary ? 'updating' : 'creating'} salary record`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      month: '',
      year: new Date().getFullYear(),
      basicSalary: '',
      paidDays: 0,
      lopDays: 0,
      earnings: [{ type: 'Allowance', amount: 0 }],
      deductions: [{ type: 'Tax', amount: 0 }]
    });
    setSelectedEmployee('');
    setEmployeeDetails(null);
    setEditingSalary(null);
  };

  const handleEditSalary = async (salary) => {
    try {
      // Fetch full salary details
      const data = await authService.getSalaryById(salary._id);
      const salaryDetails = data.salary;
      
      setFormData({
        employeeId: salaryDetails.employeeId,
        month: salaryDetails.month,
        year: salaryDetails.year,
        basicSalary: salaryDetails.basicSalary,
        paidDays: salaryDetails.paidDays,
        lopDays: salaryDetails.lopDays,
        earnings: salaryDetails.earnings.length > 0 ? salaryDetails.earnings : [{ type: 'Allowance', amount: 0 }],
        deductions: salaryDetails.deductions.length > 0 ? salaryDetails.deductions : [{ type: 'Tax', amount: 0 }]
      });
      
      setSelectedEmployee(salaryDetails.employeeId);
      setEditingSalary(salaryDetails);
      setShowSalaryForm(true);
      
      // Load employee details
      const employeeData = await authService.getEmployeeDetails(salaryDetails.employeeId);
      setEmployeeDetails(employeeData.employee);
    } catch (error) {
      console.error('Error loading salary details:', error);
      alert('Error loading salary details for editing');
    }
  };

  const handleDeleteSalary = async (salaryId) => {
    if (window.confirm('Are you sure you want to delete this salary record?')) {
      try {
        await authService.deleteSalary(salaryId);
        loadSalaries();
      } catch (error) {
        alert('Error deleting salary record');
      }
    }
  };

  const handleGeneratePayslip = async (salaryId) => {
    try {
      await authService.generatePayslip(salaryId);
      alert('Payslip generated and sent to employee email!');
      loadSalaries();
    } catch (error) {
      alert(error.response?.data?.message || 'Error generating payslip');
    }
  };

  const handleViewPayslips = async (employeeId) => {
    try {
      const data = await authService.getEmployeePayslips(employeeId);
      setSelectedEmployeePayslips(data.payslips);
      setShowPayslipsModal(true);
    } catch (error) {
      console.error('Error loading payslips:', error);
    }
  };

  const handleDownloadPayslip = async (payslipId) => {
    try {
      const blob = await authService.downloadPayslip(payslipId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `payslip-${payslipId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert('Error downloading payslip');
    }
  };

  const openAddForm = () => {
    resetForm();
    setShowSalaryForm(true);
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="salary-management">
      <div className="salary-header">
        <h2>Salary Management</h2>
        <button 
          className="add-salary-btn"
          onClick={openAddForm}
        >
          + Add Salary Record
        </button>
      </div>

      {/* Salary Records List */}
      <div className="salary-list-container">
        {loading ? (
          <div className="loading">Loading salaries...</div>
        ) : (
          <div className="salaries-grid">
            {salaries.map(salary => (
              <div key={salary._id} className="salary-card">
                <div className="salary-card-header">
                  <div className="employee-id">{salary.employeeId}</div>
                  <div className="salary-actions">
                    <button 
                      className="action-btn view-payslips-btn"
                      onClick={() => handleViewPayslips(salary.employeeId)}
                    >
                      Payslips ({salary.payslipCount || 0})
                    </button>
                    <button 
                      className="action-btn generate-btn"
                      onClick={() => handleGeneratePayslip(salary._id)}
                      //disabled={salary.status === 'paid'}
                    >
                      Generate Payslip
                    </button>
                    <button 
                      className="action-btn edit-btn"
                      onClick={() => handleEditSalary(salary)}
                    >
                      Edit
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={() => handleDeleteSalary(salary._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="salary-info">
                  <h3>{salary.name}</h3>
                  <p className="employee-email">{salary.email}</p>
                  <div className="salary-details">
                    <div className="detail-row">
                      <span>Month:</span>
                      <span>{salary.month} {salary.year}</span>
                    </div>
                    <div className="detail-row">
                      <span>Basic Salary:</span>
                      <span>${salary.basicSalary}</span>
                    </div>
                    <div className="detail-row">
                      <span>Gross Earnings:</span>
                      <span>${salary.grossEarnings}</span>
                    </div>
                    <div className="detail-row">
                      <span>Total Deductions:</span>
                      <span>${salary.totalDeductions}</span>
                    </div>
                    <div className="detail-row">
                      <span>Net Pay:</span>
                      <span className="net-pay">${salary.netPay}</span>
                    </div>
                    <div className="detail-row">
                      <span>Status:</span>
                      <span className={`status ${salary.status}`}>
                        {salary.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Salary Form Modal */}
      {showSalaryForm && (
        <div className="modal-overlay" onClick={() => setShowSalaryForm(false)}>
          <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingSalary ? 'Edit Salary Record' : 'Add Salary Record'}</h3>
              <button className="close-btn" onClick={() => setShowSalaryForm(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit} className="salary-form">
                <div className="form-section">
                  <h4>Employee Information</h4>
                  <div className="form-group">
                    <label>Select Employee *</label>
                    <select
                      value={selectedEmployee}
                      onChange={(e) => handleEmployeeSelect(e.target.value)}
                      required
                      disabled={!!editingSalary} // Disable employee selection when editing
                    >
                      <option value="">Select Employee</option>
                      {employees.map(emp => (
                        <option key={emp.employeeId} value={emp.employeeId}>
                          {emp.employeeId} - {emp.name} ({emp.designation})
                        </option>
                      ))}
                    </select>
                    {editingSalary && (
                      <small style={{color: '#6b7280', marginTop: '0.5rem', display: 'block'}}>
                        Employee cannot be changed when editing
                      </small>
                    )}
                  </div>

                  {employeeDetails && (
                    <div className="employee-auto-fill">
                      <div className="auto-fill-info">
                        <p><strong>Name:</strong> {employeeDetails.name}</p>
                        <p><strong>Email:</strong> {employeeDetails.email}</p>
                        <p><strong>Designation:</strong> {employeeDetails.designation}</p>
                        <p><strong>Department:</strong> {employeeDetails.department}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="form-section">
                  <h4>Salary Period</h4>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Month *</label>
                      <select
                        name="month"
                        value={formData.month}
                        onChange={handleInputChange}
                        required
                        //disabled={!!editingSalary} // Disable month selection when editing
                      >
                        <option value="">Select Month</option>
                        {months.map(month => (
                          <option key={month} value={month}>{month}</option>
                        ))}
                      </select>
                      {editingSalary && (
                        <small style={{color: '#6b7280', marginTop: '0.5rem', display: 'block'}}>
                          Month cannot be changed when editing
                        </small>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Year *</label>
                      <input
                        type="number"
                        name="year"
                        value={formData.year}
                        onChange={handleInputChange}
                        required
                        disabled={!!editingSalary} // Disable year selection when editing
                      />
                      {editingSalary && (
                        <small style={{color: '#6b7280', marginTop: '0.5rem', display: 'block'}}>
                          Year cannot be changed when editing
                        </small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h4>Salary Details</h4>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Basic Salary *</label>
                      <input
                        type="number"
                        name="basicSalary"
                        value={formData.basicSalary}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Paid Days</label>
                      <input
                        type="number"
                        name="paidDays"
                        value={formData.paidDays}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>LOP Days</label>
                      <input
                        type="number"
                        name="lopDays"
                        value={formData.lopDays}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <div className="section-header">
                    <h4>Additional Earnings</h4>
                    <button type="button" onClick={addEarning} className="add-item-btn">
                      + Add Earning
                    </button>
                  </div>
                  {formData.earnings.map((earning, index) => (
                    <div key={index} className="form-row item-row">
                      <div className="form-group">
                        <label>Type</label>
                        <input
                          type="text"
                          value={earning.type}
                          onChange={(e) => handleEarningChange(index, 'type', e.target.value)}
                          placeholder="Earning type"
                        />
                      </div>
                      <div className="form-group">
                        <label>Amount</label>
                        <input
                          type="number"
                          value={earning.amount}
                          onChange={(e) => handleEarningChange(index, 'amount', e.target.value)}
                          placeholder="Amount"
                        />
                      </div>
                      {formData.earnings.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeEarning(index)}
                          className="remove-item-btn"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="form-section">
                  <div className="section-header">
                    <h4>Deductions</h4>
                    <button type="button" onClick={addDeduction} className="add-item-btn">
                      + Add Deduction
                    </button>
                  </div>
                  {formData.deductions.map((deduction, index) => (
                    <div key={index} className="form-row item-row">
                      <div className="form-group">
                        <label>Type</label>
                        <input
                          type="text"
                          value={deduction.type}
                          onChange={(e) => handleDeductionChange(index, 'type', e.target.value)}
                          placeholder="Deduction type"
                        />
                      </div>
                      <div className="form-group">
                        <label>Amount</label>
                        <input
                          type="number"
                          value={deduction.amount}
                          onChange={(e) => handleDeductionChange(index, 'amount', e.target.value)}
                          placeholder="Amount"
                        />
                      </div>
                      {formData.deductions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeDeduction(index)}
                          className="remove-item-btn"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Calculated Totals */}
                <div className="form-section">
                  <h4>Salary Summary</h4>
                  <div className="salary-summary-preview">
                    <div className="summary-row">
                      <span>Basic Salary:</span>
                      <span>${formData.basicSalary || 0}</span>
                    </div>
                    <div className="summary-row">
                      <span>Additional Earnings:</span>
                      <span>${formData.earnings.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0)}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Gross Earnings:</span>
                      <span>${(parseFloat(formData.basicSalary) || 0) + formData.earnings.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Total Deductions:</span>
                      <span>${formData.deductions.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0)}</span>
                    </div>
                    <div className="summary-row net-pay">
                      <span>Net Pay:</span>
                      <span>
                        $
                        {(
                          formData.earnings.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0)) - 
                          formData.deductions.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0)
                        }
                      </span>
                    </div>
                  </div>
                </div>

                <div className="form-actions">
                  <button type="button" onClick={() => setShowSalaryForm(false)} className="cancel-btn">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className="submit-btn">
                    {loading ? (editingSalary ? 'Updating...' : 'Creating...') : (editingSalary ? 'Update Salary Record' : 'Create Salary Record')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Payslips Modal */}
      {showPayslipsModal && (
        <div className="modal-overlay" onClick={() => setShowPayslipsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Employee Payslips</h3>
              <button className="close-btn" onClick={() => setShowPayslipsModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="payslips-list">
                {selectedEmployeePayslips.length === 0 ? (
                  <p>No payslips found for this employee.</p>
                ) : (
                  selectedEmployeePayslips.map(payslip => (
                    <div key={payslip._id} className="payslip-item">
                      <div className="payslip-info">
                        <strong>{payslip.month} {payslip.year}</strong>
                        <span>Net Pay: ${payslip.netPay}</span>
                        <span>Generated: {new Date(payslip.createdAt).toLocaleDateString()}</span>
                      </div>
                      <button
                        onClick={() => handleDownloadPayslip(payslip._id)}
                        className="download-btn"
                      >
                        Download
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryManagement;