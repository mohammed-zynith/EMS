import React, { useState } from 'react';
import { authService } from '../services/auth';

const RegisterEmployee = ({ onEmployeeAdded }) => {
  const [formData, setFormData] = useState({
    // User fields
    personId: '',
    email: '',
    password: '',
    // Employee fields
    name: '',
    designation: '',
    department: '',
    phone: '',
    address: '',
    joiningDate: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.registerEmployee(formData);
      setSuccess('Employee registered successfully!');
      
      // Reset form
      setFormData({
        personId: '',
        email: '',
        password: '',
        name: '',
        designation: '',
        department: '',
        phone: '',
        address: '',
        joiningDate: ''
      });
      
      // Notify parent component
      if (onEmployeeAdded) {
        setTimeout(() => {
          onEmployeeAdded();
        }, 1500);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData({ ...formData, password });
  };

  const departments = ['Engineering', 'Management', 'Design', 'HR', 'Finance', 'Marketing', 'Sales'];
  const designations = [
    'Senior Developer',
    'Junior Developer',
    'Project Manager',
    'UI/UX Designer',
    'HR Manager',
    'Finance Analyst',
    'Sales Executive'
  ];

  return (
    <div className="register-employee-modal">
      <div className="form-description">
        <p>Fill in the employee details below to add them to your team.</p>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} className="employee-form-modal">
        {/* Personal Information Section */}
        <div className="form-section-modal">
          <h4>Personal Information</h4>
          <div className="form-group-modal">
            <label>Employee ID *</label>
            <input
              type="text"
              name="personId"
              value={formData.personId}
              onChange={handleChange}
              required
              placeholder="Enter employee ID (e.g., EMP001)"
            />
          </div>
          <div className="form-group-modal">
            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter full name"
            />
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="form-section-modal">
          <h4>Contact Information</h4>
          <div className="form-group-modal">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter email address"
            />
          </div>
          <div className="form-group-modal">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="Enter phone number"
            />
          </div>
          <div className="form-group-modal">
            <label>Address *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder="Enter full address"
              rows="3"
              className="address-textarea"
            />
          </div>
        </div>

        {/* Professional Information Section */}
        <div className="form-section-modal">
          <h4>Professional Information</h4>
          <div className="form-group-modal">
            <label>Designation *</label>
            <select
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              required
              className="form-select"
            >
              <option value="">Select designation</option>
              {designations.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <div className="form-group-modal">
            <label>Department *</label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              className="form-select"
            >
              <option value="">Select department</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <div className="form-group-modal">
            <label>Joining Date *</label>
            <input
              type="date"
              name="joiningDate"
              value={formData.joiningDate}
              onChange={handleChange}
              required
              className="date-input"
            />
          </div>
        </div>

        {/* Login Credentials Section */}
        <div className="form-section-modal">
          <h4>Login Credentials</h4>
          <div className="form-group-modal">
            <label>Password *</label>
            <div className="password-generator-modal">
              <input
                type="text"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
                placeholder="Generate or enter password"
              />
              <button type="button" onClick={generatePassword} className="generate-btn-modal">
                Generate
              </button>
            </div>
            <small>Password will be sent to the employee via email</small>
          </div>
        </div>

        <div className="form-actions-modal">
          <button 
            type="button" 
            className="cancel-btn-modal"
            onClick={() => window.location.reload()}
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="submit-btn-modal">
            {loading ? 'Adding Employee...' : 'Add Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegisterEmployee;