import React from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth';



const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  // const [payslips, setPayslips] = useState([]);
  // const [loading, setLoading] = useState(false);
  // const [showPayslipsModal, setShowPayslipsModal] = useState(false);

  return (
    <div className="employee-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Employee Portal</h1>
          <div className="user-info">
            <div className="user-details">
              <span className="welcome-text">Welcome, {user?.personId}</span>
              <span className="user-role">Employee</span>
            </div>
            <button onClick={logout} className="btn btn-primary logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="welcome-section">
          <div className="welcome-card">
            <div className="welcome-icon">👋</div>
            <h2>Hello, {user?.personId}!</h2>
            <p>Welcome to your employee dashboard. Here you can access your work-related information and tools.</p>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Quick Stats */}
          <div className="stats-section">
            <h3>Your Overview</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-info">
                  <span className="stat-number">0</span>
                  <span className="stat-label">Tasks Assigned</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <span className="stat-number">0</span>
                  <span className="stat-label">Tasks Completed</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📅</div>
                <div className="stat-info">
                  <span className="stat-number">0</span>
                  <span className="stat-label">Upcoming Deadlines</span>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="info-section">
            <div className="info-card">
              <h3>Your Information</h3>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-label">Employee ID:</span>
                  <span className="info-value">{user?.personId}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user?.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Role:</span>
                  <span className="info-value">{user?.role}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Status:</span>
                  <span className="status-badge active">Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="actions-section">
            <div className="actions-card">
              <h3>Quick Actions</h3>
              <div className="actions-grid">
                <button className="action-btn">
                  <span className="action-icon">📋</span>
                  <span className="action-text">View Tasks</span>
                </button>
                <button className="action-btn">
                  <span className="action-icon">📝</span>
                  <span className="action-text">Submit Report</span>
                </button>
                <button className="action-btn">
                  <span className="action-icon">🕒</span>
                  <span className="action-text">Time Tracking</span>
                </button>
                <button className="action-btn">
                  <span className="action-icon">📚</span>
                  <span className="action-text">Resources</span>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="activity-section">
            <div className="activity-card">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-icon">🎯</div>
                  <div className="activity-content">
                    <p>Your account was created successfully</p>
                    <span className="activity-time">Account setup completed</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">👋</div>
                  <div className="activity-content">
                    <p>Welcome to the team! We're excited to have you onboard.</p>
                    <span className="activity-time">Welcome message</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;