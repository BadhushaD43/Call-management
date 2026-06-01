import React, { useContext, useMemo, useState } from 'react';
import { CallsContext } from '../context/CallsContext';
import { AuthContext } from '../context/AuthContext';
import { BarChart2, Download, Upload, Filter, Users, CheckCircle, Clock, PhoneCall, TrendingUp, AlertTriangle, Activity, UserCheck, Plus, X } from 'lucide-react';
import CallForm from './CallForm';
import CallList from './CallList';
import * as XLSX from 'xlsx';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const { calls, getAnalytics, addCall, updateCall } = useContext(CallsContext);
  const { users } = useContext(AuthContext);
  const [filterStatus, setFilterStatus]         = useState('all');
  const [filterType, setFilterType]             = useState('all');
  const [dateRange, setDateRange]               = useState('all');
  const [selectedEmployeeId, setSelectedEmployeeId]   = useState('');
  const [selectedCallId, setSelectedCallId]           = useState('');
  const [assignmentMessage, setAssignmentMessage]     = useState('');
  const [showTaskForm, setShowTaskForm]               = useState(false);
  const [bulkRows, setBulkRows]                       = useState(null);
  const [bulkEmployeeId, setBulkEmployeeId]           = useState('');
  const bulkInputRef = React.useRef();
  const analytics = useMemo(() => getAnalytics(), [getAnalytics]);
  const employees = useMemo(
    () => users
      .filter((u) => u.role === 'employee')
      .sort((a, b) => a.name.localeCompare(b.name)),
    [users]
  );

  const filteredCalls = useMemo(() => {
    let result = calls;
    if (filterStatus !== 'all') result = result.filter((c) => c.status === filterStatus);
    if (filterType   !== 'all') result = result.filter((c) => c.callType === filterType);
    if (dateRange !== 'all') {
      const now = new Date();
      if (dateRange === 'today') {
        result = result.filter((c) => {
          const d = new Date(c.createdAt); d.setHours(0,0,0,0);
          const t = new Date(); t.setHours(0,0,0,0);
          return d.getTime() === t.getTime();
        });
      } else if (dateRange === 'week') {
        const ago = new Date(now - 7*864e5);
        result = result.filter((c) => new Date(c.createdAt) >= ago);
      } else if (dateRange === 'month') {
        const ago = new Date(now - 30*864e5);
        result = result.filter((c) => new Date(c.createdAt) >= ago);
      }
    }
    return result;
  }, [calls, filterStatus, filterType, dateRange]);

  const assignableCalls = useMemo(
    () => [...calls].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [calls]
  );

  const employeeTaskCounts = useMemo(() => {
    const counts = {};
    calls.forEach((call) => {
      const employee = employees.find((item) =>
        item.id === call.employeeId || (!call.employeeId && item.name === call.employeeName)
      );
      if (!employee) return;
      counts[employee.id] = (counts[employee.id] || 0) + 1;
    });
    return counts;
  }, [calls, employees]);

  const selectedCall = useMemo(
    () => assignableCalls.find((call) => String(call.id) === selectedCallId) || null,
    [assignableCalls, selectedCallId]
  );

  const generateReport = () => {
    const r = { totalCalls: filteredCalls.length, callsByStatus: {}, callsByType: {}, callsByEmployee: {} };
    filteredCalls.forEach((c) => {
      const employeeName = c.employeeName || 'Unassigned';
      r.callsByStatus[c.status]   = (r.callsByStatus[c.status]   || 0) + 1;
      r.callsByType[c.callType]   = (r.callsByType[c.callType]   || 0) + 1;
      if (!r.callsByEmployee[employeeName]) r.callsByEmployee[employeeName] = { total: 0, completed: 0, duration: 0 };
      r.callsByEmployee[employeeName].total    += 1;
      if (c.status === 'completed') r.callsByEmployee[employeeName].completed += 1;
      r.callsByEmployee[employeeName].duration += c.duration || 0;
    });
    r.topPerformers = Object.entries(r.callsByEmployee)
      .map(([name, d]) => ({ name, ...d, completionRate: d.total > 0 ? ((d.completed/d.total)*100).toFixed(1) : 0 }))
      .filter((employee) => employee.name !== 'Unassigned')
      .sort((a, b) => b.completed - a.completed).slice(0, 5);
    const done = filteredCalls.filter((c) => c.status === 'completed');
    const dur  = done.reduce((s, c) => s + (c.duration || 0), 0);
    r.qualityMetrics = {
      completionRate: filteredCalls.length > 0 ? ((done.length/filteredCalls.length)*100).toFixed(1) : 0,
      averageDuration: done.length > 0 ? (dur/done.length).toFixed(2) : 0,
      missedCallRate: filteredCalls.length > 0 ? ((filteredCalls.filter((c) => c.status==='missed').length/filteredCalls.length)*100).toFixed(1) : 0,
    };
    return r;
  };

  const report = generateReport();

  const handleExportReport = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ['Report Generated', new Date().toLocaleString()],
      ['Total Calls', report.totalCalls],
      ['Total Employees', Object.keys(report.callsByEmployee).length],
      ['Completion Rate (%)', report.qualityMetrics.completionRate],
      ['Average Duration (min)', report.qualityMetrics.averageDuration],
      ['Missed Call Rate (%)', report.qualityMetrics.missedCallRate],
    ]), 'Summary');
    const perfData = [['Employee','Total Calls','Completed','Completion Rate (%)','Total Duration (min)']];
    report.topPerformers.forEach((p) => perfData.push([p.name, p.total, p.completed, p.completionRate, p.duration]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(perfData), 'Top Performers');
    XLSX.writeFile(wb, `call-report-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleBulkFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
        const parsed = rows.map((row) => ({
          customerName:    String(row['Customer Name']    || row.customerName    || ''),
          phoneNumber:     String(row['Phone Number']     || row.phoneNumber     || ''),
          customerAddress: String(row['Customer Address'] || row.customerAddress || ''),
          extraDetails:    String(row['Extra Details']    || row.extraDetails    || ''),
          callType:        String(row['Call Type']        || row.callType        || 'inbound'),
          duration:        parseInt(row.Duration          || row.duration,        10) || 0,
          status:          String(row.Status              || row.status          || 'pending'),
          description:     String(row.Description         || row.description     || ''),
        }));
        setBulkEmployeeId('');
        setBulkRows(parsed);
      } catch {
        alert('Failed to read file. Please check the format.');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleBulkConfirm = () => {
    if (!bulkEmployeeId) { alert('Please select an employee to assign all tasks to.'); return; }
    const emp = employees.find((e) => e.id === bulkEmployeeId);
    let count = 0;
    bulkRows.forEach((row) => {
      if (row.customerName || row.phoneNumber || row.description) {
        addCall({ ...row, employeeId: emp.id, employeeName: emp.name });
        count++;
      }
    });
    setBulkRows(null);
    setBulkEmployeeId('');
    alert(`Successfully assigned ${count} task(s) to ${emp.name}.`);
  };

  const handleAssignTask = () => {
    if (!selectedEmployeeId || !selectedCall) {
      setAssignmentMessage('Select both an employee and a task to assign.');
      return;
    }

    const employee = employees.find((item) => item.id === selectedEmployeeId);
    if (!employee) {
      setAssignmentMessage('The selected employee is no longer available.');
      return;
    }

    updateCall(selectedCall.id, {
      employeeId: employee.id,
      employeeName: employee.name,
    });
    setAssignmentMessage(`Assigned "${selectedCall.customerName || 'task'}" to ${employee.name}.`);
  };

  const summaryCards = [
    { label: 'Total Calls',      value: analytics.totalCalls,                          Icon: PhoneCall,      color: '#6c63ff' },
    { label: 'In Progress',      value: report.callsByStatus['in-progress'] || 0,      Icon: Clock,          color: '#06b6d4' },
    { label: 'Total Employees',  value: employees.length,                               Icon: Users,          color: '#7c3aed' },
    { label: 'Completion Rate',  value: `${report.qualityMetrics.completionRate}%`,     Icon: CheckCircle,    color: '#10b981' },
    { label: 'Avg Duration',     value: `${report.qualityMetrics.averageDuration} min`, Icon: Activity,       color: '#f59e0b' },
  ];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Manage and analyse all call activity across the organisation</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => setShowTaskForm((prev) => !prev)}>
            {showTaskForm ? <><X size={16} /> Close Task Form</> : <><Plus size={16} /> Create Task</>}
          </button>
          <button className="btn-bulk-assign" onClick={() => bulkInputRef.current.click()}>
            <Upload size={16} /> Bulk Assign
          </button>
          <input ref={bulkInputRef} type="file" accept=".xlsx,.xls" style={{ display: 'none' }} onChange={handleBulkFileChange} />
        </div>
      </div>

      {showTaskForm && <CallForm onClose={() => setShowTaskForm(false)} />}

      {bulkRows && (
        <div className="bulk-modal-overlay">
          <div className="bulk-modal">
            <div className="bulk-modal-header">
              <h3><Upload size={16} /> Bulk Assign Preview</h3>
              <button className="bulk-modal-close" onClick={() => setBulkRows(null)}><X size={18} /></button>
            </div>
            <div className="bulk-modal-employee-bar">
              <label>Assign all {bulkRows.length} customer(s) to:</label>
              <select value={bulkEmployeeId} onChange={(e) => setBulkEmployeeId(e.target.value)}>
                <option value="">— Select Employee —</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                ))}
              </select>
            </div>
            <div className="bulk-table-wrap">
              <table className="bulk-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer Name</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Call Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkRows.map((row, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{row.customerName || <em>—</em>}</td>
                      <td>{row.phoneNumber  || <em>—</em>}</td>
                      <td>{row.customerAddress || <em>—</em>}</td>
                      <td>{row.callType}</td>
                      <td>{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bulk-modal-footer">
              <button className="btn-export" onClick={handleBulkConfirm}>
                <UserCheck size={15} /> Confirm &amp; Assign All
              </button>
              <button className="btn-cancel" onClick={() => setBulkRows(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="summary-section">
        {summaryCards.map(({ label, value, Icon, color }) => (
          <div className="summary-card" key={label}>
            <div className="summary-icon" style={{ background: `${color}22`, color }}>
              <Icon size={22} strokeWidth={2} />
            </div>
            <h4>{label}</h4>
            <p className="summary-number">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters-section">
        <h3><Filter size={16} strokeWidth={2.2} /> Report Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Call Status</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="missed">Missed</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Call Type</label>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="inbound">Inbound</option>
              <option value="outbound">Outbound</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Date Range</label>
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
          <button className="btn-export" onClick={handleExportReport}>
            <Download size={15} strokeWidth={2.2} /> Export Report
          </button>
        </div>
      </div>

      <div className="assignment-section">
        <h3><UserCheck size={16} strokeWidth={2.2} /> Employee Task Assignment</h3>
        <div className="assignment-grid">
          <div className="employee-directory">
            <div className="section-subtitle">Employee List</div>
            {employees.length === 0 ? (
              <p className="no-data">No employees available yet. Create employees from the manager dashboard first.</p>
            ) : (
              <div className="employee-directory-list">
                {employees.map((employee) => (
                  <button
                    type="button"
                    key={employee.id}
                    className={`employee-directory-item${selectedEmployeeId === employee.id ? ' active' : ''}`}
                    onClick={() => setSelectedEmployeeId(employee.id)}
                  >
                    <div>
                      <strong>{employee.name}</strong>
                      <span>{employee.id}</span>
                    </div>
                    <span className="employee-task-count">{employeeTaskCounts[employee.id] || 0} tasks</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="assignment-card">
            <div className="section-subtitle">Assign Employee To Task</div>
            <div className="assignment-form">
              <div className="filter-group">
                <label>Select Employee</label>
                <select value={selectedEmployeeId} onChange={(e) => setSelectedEmployeeId(e.target.value)}>
                  <option value="">Choose employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} ({employee.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>Select Task</label>
                <select value={selectedCallId} onChange={(e) => setSelectedCallId(e.target.value)}>
                  <option value="">Choose task</option>
                  {assignableCalls.map((call) => (
                    <option key={call.id} value={call.id}>
                      {call.customerName || 'Unnamed customer'} - {call.phoneNumber || 'No phone'} - {call.status}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn-export" onClick={handleAssignTask} type="button">
                <UserCheck size={15} strokeWidth={2.2} /> Assign Task
              </button>
            </div>

            {assignmentMessage && <p className="assignment-message">{assignmentMessage}</p>}

            {selectedCall && (
              <div className="assignment-preview">
                <div><strong>Customer:</strong> {selectedCall.customerName || 'Not provided'}</div>
                <div><strong>Phone:</strong> {selectedCall.phoneNumber || 'Not provided'}</div>
                <div><strong>Address:</strong> {selectedCall.customerAddress || 'Not provided'}</div>
                <div><strong>Extra:</strong> {selectedCall.extraDetails || 'Not provided'}</div>
                <div><strong>Status:</strong> {selectedCall.status}</div>
                <div><strong>Current Employee:</strong> {selectedCall.employeeName || 'Unassigned'}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quality Metrics */}
      <div className="metrics-section">
        <h3><BarChart2 size={16} strokeWidth={2.2} /> Quality Metrics</h3>
        <div className="metrics-grid">
          {[
            { label: 'Completion Rate',  value: `${report.qualityMetrics.completionRate}%`,     Icon: CheckCircle,    color: '#10b981' },
            { label: 'Average Duration', value: `${report.qualityMetrics.averageDuration} min`, Icon: Clock,          color: '#06b6d4' },
            { label: 'Missed Call Rate', value: `${report.qualityMetrics.missedCallRate}%`,     Icon: AlertTriangle,  color: '#ef4444' },
            { label: 'Filtered Calls',   value: filteredCalls.length,                           Icon: TrendingUp,     color: '#6c63ff' },
          ].map(({ label, value, Icon, color }) => (
            <div className="metric-card" key={label}>
              <div className="metric-icon" style={{ background: `${color}22`, color }}>
                <Icon size={20} strokeWidth={2} />
              </div>
              <h4>{label}</h4>
              <p className="metric-value">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Performers */}
      <div className="performers-section">
        <h3><TrendingUp size={16} strokeWidth={2.2} /> Top Performers</h3>
        <div className="performers-table">
          {report.topPerformers.length === 0 ? (
            <p className="no-data">No data available yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Employee</th>
                  <th>Total Calls</th>
                  <th>Completed</th>
                  <th>Completion Rate</th>
                  <th>Total Duration</th>
                </tr>
              </thead>
              <tbody>
                {report.topPerformers.map((p, i) => (
                  <tr key={i}>
                    <td><span className="rank-badge">#{i + 1}</span></td>
                    <td>{p.name}</td>
                    <td>{p.total}</td>
                    <td>{p.completed}</td>
                    <td><span className="badge status-completed">{p.completionRate}%</span></td>
                    <td>{p.duration} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Filtered Calls */}
      <div className="calls-section">
        <h3><PhoneCall size={16} strokeWidth={2.2} /> Filtered Calls
          <span className="calls-count">{filteredCalls.length}</span>
        </h3>
        <CallList calls={filteredCalls} isEditable={false} />
      </div>
    </div>
  );
};

export default AdminDashboard;
