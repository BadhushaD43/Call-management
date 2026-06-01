import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { PhoneCall, LogOut, User, Shield, Briefcase } from 'lucide-react';
import '../styles/Header.css';

const ROLE_META = {
  employee: { label: 'Employee', Icon: Briefcase },
  manager:  { label: 'Manager',  Icon: User },
  admin:    { label: 'Admin',    Icon: Shield },
};

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const meta = ROLE_META[user?.role] || ROLE_META.employee;

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          <h1 className="app-title">
            <PhoneCall size={22} strokeWidth={2.2} className="title-icon" />
            Call Management System
          </h1>
        </div>
        <div className="header-right">
          <div className="user-info">
            <div className="user-avatar">
              <User size={15} strokeWidth={2.5} />
            </div>
            <span className="user-name">{user?.name}</span>
            <span className={`role-badge role-${user?.role}`}>
              <meta.Icon size={11} strokeWidth={2.5} />
              {meta.label}
            </span>
          </div>
          <button className="btn-logout" onClick={logout}>
            <LogOut size={14} strokeWidth={2.5} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
