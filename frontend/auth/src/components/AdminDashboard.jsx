import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import RegisterEmployee from './RegisterEmployee';
import { authService } from '../services/auth';
import SalaryManagement from './SalaryManagement'; 


const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSection, setActiveSection] = useState('employees');
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await authService.getEmployees();
      setEmployees(data.employees);
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleDeleteEmployee = async (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await authService.deleteEmployee(employeeId);
        loadEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
    }
  };

  const handleEmployeeAdded = () => {
    loadEmployees();
    setShowAddEmployeeModal(false);
  };

  // Filter employees based on search
  const filteredEmployees = employees.filter(employee =>
    employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
    const getSalaryData = (employee) => {
    const baseSalaries = {
      'EMP001': 8500,
      'EMP002': 7200,
      'EMP003': 6500,
      'default': 6000
    };
    
    const baseSalary = baseSalaries[employee.personId] || baseSalaries.default;
    const netSalary = baseSalary - 1000;
    const status = employee.personId === 'EMP003' ? 'Inactive' : `$${baseSalary - 2400}`;

    return { baseSalary, netSalary, status };
  };

  const getDesignation = (email) => {
    if (email.includes('developer')) return 'Senior Developer';
    if (email.includes('manager')) return 'Project Manager';
    if (email.includes('designer')) return 'UI/UX Designer';
    return 'Software Engineer';
  };

  const getDepartment = (designation) => {
    if (designation.includes('Developer')) return 'Engineering';
    if (designation.includes('Manager')) return 'Management';
    if (designation.includes('Designer')) return 'Design';
    return 'Engineering';
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'employees', label: 'Employee Management', icon: '👥' },
    { id: 'salary', label: 'Salary Management', icon: '💰' },
    { id: 'transactions', label: 'In/Out Transactions', icon: '🔄' },
    { id: 'reports', label: 'Reports & Billing', icon: '📈' },
    { id: 'support', label: 'Help & Support', icon: '❓' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <div className="admin-dashboard-new">
      {/* Sidebar and Main Content remain the same */}
      <div className="sidebar">
        <div className="company-brand">
          <h2>Zynith IT Solutions</h2>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="dashboard-header-new">
          <div className="header-left">
            <h1>Employee Management</h1>
            <p>Manage your team members and their information</p>
          </div>
          <div className="header-right">
            <div className="admin-user">
              <span className="user-avatar">A</span>
              <span className="user-name">Admin</span>
            </div>
            <button onClick={logout} className="logout-btn-new">
              Logout
            </button>
          </div>
        </header>

             {activeSection === 'salary' && (
            <div className="content-area">
              <SalaryManagement />
            </div>
        )}
     
        

        {/* Employee Management Section */}
        {activeSection === 'employees' && (
          <div className="content-area">
            {/* Search and Filters */}
            <div className="search-section">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="filters">
                <select className="filter-select">
                  <option>All Status</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
                <select className="filter-select">
                  <option>All Departments</option>
                  <option>Engineering</option>
                  <option>Management</option>
                  <option>Design</option>
                </select>
              </div>
            </div>

            {/* Header with Add Button */}
            <div className="section-header">
              <h3>Employees ({filteredEmployees.length})</h3>
              <button 
                className="add-employee-btn"
                onClick={() => setShowAddEmployeeModal(true)}
              >
                <span className="btn-icon">+</span>
                Add Employee
              </button>
            </div>

            {/* Employees Table */}
                  <div className="employees-table-container">
        <table className="employees-table-new">
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Designation</th>
              <th>Department</th>
              <th>Phone</th>
              <th>Joining Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="loading-cell">
                  Loading employees...
                </td>
              </tr>
            ) : filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  No employees found
                </td>
              </tr>
            ) : (
              filteredEmployees.map(employee => (
                <tr key={employee._id} className="employee-row">
                  <td>
                    <div className="employee-info">
                      <div className="employee-id">{employee.employeeId}</div>
                    </div>
                  </td>
                  <td>
                    <div className="employee-info">
                      <div className="employee-name">{employee.name}</div>
                      <div className="employee-email">{employee.email}</div>
                    </div>
                  </td>
                  <td>{employee.designation}</td>
                  <td>{employee.department}</td>
                  <td>{employee.phone}</td>
                  <td>{new Date(employee.joiningDate).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="edit-btn">Edit</button>
                      <button 
                        className="delete-btn-new"
                        onClick={() => handleDeleteEmployee(employee.employeeId)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
          </div>
        )}

        {/* Dashboard Section */}
        {activeSection === 'dashboard' && (
          <div className="content-area">
            <h2>Dashboard Overview</h2>
            <div className="stats-grid-new">
              <div className="stat-card-new">
                <div className="stat-icon-new">👥</div>
                <div className="stat-content">
                  <h3>Total Employees</h3>
                  <span className="stat-number">{employees.length}</span>
                </div>
              </div>
              <div className="stat-card-new">
                <div className="stat-icon-new">💰</div>
                <div className="stat-content">
                  <h3>Active Payroll</h3>
                  <span className="stat-number">${(employees.length * 6000).toLocaleString()}</span>
                </div>
              </div>
              <div className="stat-card-new">
                <div className="stat-icon-new">✅</div>
                <div className="stat-content">
                  <h3>Active Employees</h3>
                  <span className="stat-number">{employees.filter(e => e.isActive).length}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Other Sections */}
        {activeSection !== 'dashboard' && activeSection !== 'employees' && (
          <div className="content-area">
            <h2>{menuItems.find(item => item.id === activeSection)?.label}</h2>
            <p>This section is under development.</p>
          </div>
        )}
      </div>
      {/* Add Employee Modal */}
      {showAddEmployeeModal && (
        <div className="modal-overlay" onClick={() => setShowAddEmployeeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Employee</h3>
              <button 
                className="close-btn"
                onClick={() => setShowAddEmployeeModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <RegisterEmployee onEmployeeAdded={handleEmployeeAdded} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;