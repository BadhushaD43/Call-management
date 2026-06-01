import React, { useContext, useMemo, useState } from 'react';
import { CallsContext } from '../context/CallsContext';
import { AuthContext } from '../context/AuthContext';
import CallList from './CallList';
import {
  BarChart2, Users, Shield, Plus, Trash2,
  PhoneCall, Clock, CheckCircle, AlertCircle, Activity,
  User, Hash, Phone, Mail, Calendar, UserCheck,
} from 'lucide-react';
import '../styles/ManagerDashboard.css';

const EMPTY_EMP   = { name: '', id: '', phone: '', email: '', age: '', gender: '' };
const EMPTY_ADMIN = { name: '', id: '', phone: '', email: '' };

const ManagerDashboard = () => {
  const { calls, getAnalytics }                   = useContext(CallsContext);
  const { users, addEmployee, addAdmin, deleteUser } = useContext(AuthContext);
  const analytics = useMemo(() => getAnalytics(), [getAnalytics]);

  const [activeTab, setActiveTab]       = useState('analytics');
  const [empForm, setEmpForm]           = useState(EMPTY_EMP);
  const [adminForm, setAdminForm]       = useState(EMPTY_ADMIN);
  const [empErrors, setEmpErrors]       = useState({});
  const [adminErrors, setAdminErrors]   = useState({});
  const [empSuccess, setEmpSuccess]     = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');

  const employees = users.filter((u) => u.role === 'employee');
  const admins    = users.filter((u) => u.role === 'admin');

  const callsByEmployee = useMemo(() => {
    const g = {};
    calls.forEach((c) => {
      if (!g[c.employeeId]) g[c.employeeId] = { employeeName: c.employeeName, calls: [] };
      g[c.employeeId].calls.push(c);
    });
    return g;
  }, [calls]);

  const getStats = (id) => {
    const ec = callsByEmployee[id]?.calls || [];
    const dur = ec.reduce((s, c) => s + (c.duration || 0), 0);
    const done = ec.filter((c) => c.status === 'completed').length;
    return {
      total: ec.length, done,
      inProgress: ec.filter((c) => c.status === 'in-progress').length,
      pending:    ec.filter((c) => c.status === 'pending').length,
      missed:     ec.filter((c) => c.status === 'missed').length,
      avgDur: ec.length > 0 ? (dur / ec.length).toFixed(2) : 0,
    };
  };

  const validateEmp = () => {
    const e = {};
    if (!empForm.name.trim())  e.name  = 'Full name is required';
    if (!empForm.id.trim())    e.id    = 'Employee ID is required';
    if (!empForm.phone.trim()) e.phone = 'Phone number is required';
    if (!empForm.email.trim()) e.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(empForm.email)) e.email = 'Enter a valid email address';
    if (!empForm.age)          e.age   = 'Age is required';
    else if (empForm.age < 18 || empForm.age > 80) e.age = 'Age must be between 18 and 80';
    if (!empForm.gender)       e.gender = 'Please select a gender';
    return e;
  };

  const validateAdmin = () => {
    const e = {};
    if (!adminForm.name.trim())  e.name  = 'Full name is required';
    if (!adminForm.id.trim())    e.id    = 'Admin ID is required';
    if (!adminForm.phone.trim()) e.phone = 'Phone number is required';
    if (!adminForm.email.trim()) e.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(adminForm.email)) e.email = 'Enter a valid email address';
    return e;
  };

  const handleEmpSubmit = (e) => {
    e.preventDefault();
    const errs = validateEmp();
    if (Object.keys(errs).length) { setEmpErrors(errs); return; }
    addEmployee(empForm);
    setEmpForm(EMPTY_EMP); setEmpErrors({});
    setEmpSuccess(`Employee "${empForm.name}" created successfully.`);
    setTimeout(() => setEmpSuccess(''), 3500);
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    const errs = validateAdmin();
    if (Object.keys(errs).length) { setAdminErrors(errs); return; }
    addAdmin(adminForm);
    setAdminForm(EMPTY_ADMIN); setAdminErrors({});
    setAdminSuccess(`Admin "${adminForm.name}" created successfully.`);
    setTimeout(() => setAdminSuccess(''), 3500);
  };

  const tabs = [
    { key: 'analytics', label: 'Analytics',  Icon: BarChart2 },
    { key: 'employees', label: 'Employees',  Icon: Users },
    { key: 'admins',    label: 'Admins',     Icon: Shield },
  ];

  const overallStats = [
    { label: 'Total Calls',   value: analytics.totalCalls,                          Icon: PhoneCall,   color: '#6c63ff' },
    { label: 'In Progress',   value: analytics.callsByStatus?.['in-progress'] || 0, Icon: Clock,       color: '#06b6d4' },
    { label: 'Completed',     value: analytics.callsByStatus?.completed || 0,       Icon: CheckCircle, color: '#10b981' },
    { label: 'Pending',       value: analytics.callsByStatus?.pending || 0,         Icon: AlertCircle, color: '#f59e0b' },
    { label: 'Missed',        value: analytics.callsByStatus?.missed || 0,          Icon: AlertCircle, color: '#ef4444' },
    { label: 'Avg Duration',  value: `${analytics.averageDuration} min`,            Icon: Activity,    color: '#7c3aed' },
    { label: 'Total Duration',value: `${analytics.totalDuration} min`,              Icon: Clock,       color: '#64748b' },
  ];

  return (
    <div className="manager-dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Manager Dashboard</h2>
          <p>Monitor team performance and manage members</p>
        </div>
      </div>

      {/* Tab Nav */}
      <div className="mgr-tabs">
        {tabs.map(({ key, label, Icon }) => (
          <button key={key}
            className={`mgr-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => setActiveTab(key)}>
            <Icon size={15} strokeWidth={2.2} />
            {label}
          </button>
        ))}
      </div>

      {/* ── ANALYTICS ── */}
      {activeTab === 'analytics' && (
        <>
          <div className="analytics-section">
            <h3><BarChart2 size={16} strokeWidth={2} /> Overall Statistics</h3>
            <div className="stats-grid">
              {overallStats.map(({ label, value, Icon, color }) => (
                <div key={label} className="stat-card">
                  <div className="stat-icon-wrap" style={{ background: `${color}22`, color }}>
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <div>
                    <h4>{label}</h4>
                    <p className="stat-number">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="employee-report-section">
            <h3><UserCheck size={16} strokeWidth={2} /> Employee Performance</h3>
            <div className="employees-grid">
              {Object.entries(callsByEmployee).map(([id, { employeeName }]) => {
                const s    = getStats(id);
                const rate = s.total > 0 ? ((s.done / s.total) * 100).toFixed(1) : 0;
                return (
                  <div key={id} className="employee-card">
                    <h4><User size={14} strokeWidth={2} /> {employeeName}</h4>
                    <div className="employee-stats">
                      {[
                        { label: 'Total Calls',     val: s.total,          cls: '' },
                        { label: 'In Progress',     val: s.inProgress,     cls: 'info' },
                        { label: 'Completed',       val: s.done,           cls: 'success' },
                        { label: 'Pending',         val: s.pending,        cls: 'warning' },
                        { label: 'Missed',          val: s.missed,         cls: 'error' },
                        { label: 'Completion Rate', val: `${rate}%`,       cls: '' },
                        { label: 'Avg Duration',    val: `${s.avgDur} min`,cls: '' },
                      ].map((r) => (
                        <div key={r.label} className="stat">
                          <span className="label">{r.label}</span>
                          <span className={`value ${r.cls}`}>{r.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="calls-detail-section">
            <h3><PhoneCall size={16} strokeWidth={2} /> All Calls</h3>
            <CallList calls={calls} isEditable={false} />
          </div>
        </>
      )}

      {/* ── EMPLOYEES ── */}
      {activeTab === 'employees' && (
        <div className="user-mgmt-section">
          <div className="user-mgmt-grid">
            <div className="user-form-card">
              <h3><Plus size={16} strokeWidth={2.5} /> Create Employee</h3>
              {empSuccess && <div className="success-msg"><CheckCircle size={14} /> {empSuccess}</div>}
              <form onSubmit={handleEmpSubmit} noValidate>
                <div className="form-row-2">
                  <div className="form-group">
                    <label><User size={12} /> Full Name</label>
                    <input type="text" placeholder="John Doe"
                      value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                      className={empErrors.name ? 'error' : ''} />
                    {empErrors.name && <span className="error-text">{empErrors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label><Hash size={12} /> Employee ID</label>
                    <input type="text" placeholder="EMP-001"
                      value={empForm.id} onChange={(e) => setEmpForm({ ...empForm, id: e.target.value })}
                      className={empErrors.id ? 'error' : ''} />
                    {empErrors.id && <span className="error-text">{empErrors.id}</span>}
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label><Phone size={12} /> Phone</label>
                    <input type="tel" placeholder="+1 234 567 8900"
                      value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                      className={empErrors.phone ? 'error' : ''} />
                    {empErrors.phone && <span className="error-text">{empErrors.phone}</span>}
                  </div>
                  <div className="form-group">
                    <label><Mail size={12} /> Email</label>
                    <input type="email" placeholder="john@company.com"
                      value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                      className={empErrors.email ? 'error' : ''} />
                    {empErrors.email && <span className="error-text">{empErrors.email}</span>}
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label><Calendar size={12} /> Age</label>
                    <input type="number" placeholder="25" min="18" max="80"
                      value={empForm.age} onChange={(e) => setEmpForm({ ...empForm, age: e.target.value })}
                      className={empErrors.age ? 'error' : ''} />
                    {empErrors.age && <span className="error-text">{empErrors.age}</span>}
                  </div>
                  <div className="form-group">
                    <label><Users size={12} /> Gender</label>
                    <select value={empForm.gender} onChange={(e) => setEmpForm({ ...empForm, gender: e.target.value })}
                      className={empErrors.gender ? 'error' : ''}>
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not">Prefer not to say</option>
                    </select>
                    {empErrors.gender && <span className="error-text">{empErrors.gender}</span>}
                  </div>
                </div>
                <button type="submit" className="btn-primary btn-full">
                  <Plus size={15} /> Create Employee
                </button>
              </form>
            </div>

            <div className="user-list-card">
              <h3><Users size={16} strokeWidth={2} /> All Employees <span className="count-badge">{employees.length}</span></h3>
              {employees.length === 0 ? (
                <div className="empty-list">No employees have been created yet.</div>
              ) : (
                <div className="user-table-wrap">
                  <table className="user-table">
                    <thead>
                      <tr><th>Name</th><th>ID</th><th>Phone</th><th>Email</th><th>Age</th><th>Gender</th><th></th></tr>
                    </thead>
                    <tbody>
                      {employees.map((emp) => (
                        <tr key={emp.id}>
                          <td>{emp.name}</td>
                          <td><span className="id-chip">{emp.id}</span></td>
                          <td>{emp.phone}</td>
                          <td>{emp.email}</td>
                          <td>{emp.age}</td>
                          <td><span className="gender-chip">{emp.gender}</span></td>
                          <td>
                            <button className="btn-small btn-delete" onClick={() => deleteUser(emp.id)} title="Remove employee">
                              <Trash2 size={13} strokeWidth={2.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── ADMINS ── */}
      {activeTab === 'admins' && (
        <div className="user-mgmt-section">
          <div className="user-mgmt-grid">
            <div className="user-form-card">
              <h3><Plus size={16} strokeWidth={2.5} /> Create Admin</h3>
              {adminSuccess && <div className="success-msg"><CheckCircle size={14} /> {adminSuccess}</div>}
              <form onSubmit={handleAdminSubmit} noValidate>
                <div className="form-row-2">
                  <div className="form-group">
                    <label><User size={12} /> Full Name</label>
                    <input type="text" placeholder="Jane Smith"
                      value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                      className={adminErrors.name ? 'error' : ''} />
                    {adminErrors.name && <span className="error-text">{adminErrors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label><Hash size={12} /> Admin ID</label>
                    <input type="text" placeholder="ADM-001"
                      value={adminForm.id} onChange={(e) => setAdminForm({ ...adminForm, id: e.target.value })}
                      className={adminErrors.id ? 'error' : ''} />
                    {adminErrors.id && <span className="error-text">{adminErrors.id}</span>}
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label><Phone size={12} /> Phone</label>
                    <input type="tel" placeholder="+1 234 567 8900"
                      value={adminForm.phone} onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                      className={adminErrors.phone ? 'error' : ''} />
                    {adminErrors.phone && <span className="error-text">{adminErrors.phone}</span>}
                  </div>
                  <div className="form-group">
                    <label><Mail size={12} /> Email</label>
                    <input type="email" placeholder="jane@company.com"
                      value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                      className={adminErrors.email ? 'error' : ''} />
                    {adminErrors.email && <span className="error-text">{adminErrors.email}</span>}
                  </div>
                </div>
                <button type="submit" className="btn-primary btn-full">
                  <Plus size={15} /> Create Admin
                </button>
              </form>
            </div>

            <div className="user-list-card">
              <h3><Shield size={16} strokeWidth={2} /> All Admins <span className="count-badge">{admins.length}</span></h3>
              {admins.length === 0 ? (
                <div className="empty-list">No admins have been created yet.</div>
              ) : (
                <div className="user-table-wrap">
                  <table className="user-table">
                    <thead>
                      <tr><th>Name</th><th>ID</th><th>Phone</th><th>Email</th><th></th></tr>
                    </thead>
                    <tbody>
                      {admins.map((adm) => (
                        <tr key={adm.id}>
                          <td>{adm.name}</td>
                          <td><span className="id-chip">{adm.id}</span></td>
                          <td>{adm.phone}</td>
                          <td>{adm.email}</td>
                          <td>
                            <button className="btn-small btn-delete" onClick={() => deleteUser(adm.id)} title="Remove admin">
                              <Trash2 size={13} strokeWidth={2.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
