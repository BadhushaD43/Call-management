import React, { useContext } from 'react';
import { CallsContext } from '../context/CallsContext';
import { AuthContext } from '../context/AuthContext';
import CallList from './CallList';
import { PhoneCall, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import '../styles/EmployeeDashboard.css';

const EmployeeDashboard = () => {
  const { getCallsByEmployee } = useContext(CallsContext);
  const { user } = useContext(AuthContext);
  const employeeCalls = getCallsByEmployee(user.id, user.name);

  const stats = [
    { label: 'Total Calls',  value: employeeCalls.length,                                          Icon: PhoneCall,   color: '#6c63ff' },
    { label: 'In Progress',  value: employeeCalls.filter((c) => c.status === 'in-progress').length, Icon: Clock,       color: '#06b6d4' },
    { label: 'Pending',      value: employeeCalls.filter((c) => c.status === 'pending').length,     Icon: AlertCircle, color: '#f59e0b' },
    { label: 'Completed',    value: employeeCalls.filter((c) => c.status === 'completed').length,   Icon: CheckCircle, color: '#10b981' },
  ];

  return (
    <div className="employee-dashboard">
      <div className="dashboard-header">
        <div>
          <h2>My Assigned Tasks</h2>
          <p className="dashboard-subtitle">Only tasks assigned to {user?.name} are shown here.</p>
        </div>
      </div>

      <div className="stats">
        {stats.map(({ label, value, Icon, color }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon-wrap" style={{ background: `${color}22`, color }}>
              <Icon size={20} strokeWidth={2} />
            </div>
            <div>
              <h3>{label}</h3>
              <p className="stat-number">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <CallList calls={employeeCalls} />
    </div>
  );
};

export default EmployeeDashboard;
