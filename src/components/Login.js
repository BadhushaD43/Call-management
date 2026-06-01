import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, ChevronDown, Hash, LogIn, PhoneCall } from 'lucide-react';
import '../styles/Login.css';

const Login = () => {
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [role, setRole]           = useState('employee');
  const [providedId, setProvidedId] = useState('');
  const [error, setError]         = useState('');
  const { login } = useContext(AuthContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all required fields.'); return; }
    if (!login(email, password, role, providedId || undefined)) {
      setError('Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">
          <PhoneCall size={32} strokeWidth={2} />
        </div>
        <h1>Call Management System</h1>
        <p className="login-subtitle">Sign in to your account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon" />
              <input id="email" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com" />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input id="password" type="password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password" />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <div className="input-icon-wrap select-wrap">
              <ChevronDown size={16} className="input-icon input-icon-right" />
              <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {role === 'employee' && (
            <div className="form-group">
              <label htmlFor="providedId">Employee ID <span className="optional">(optional)</span></label>
              <div className="input-icon-wrap">
                <Hash size={16} className="input-icon" />
                <input id="providedId" type="text" value={providedId}
                  onChange={(e) => setProvidedId(e.target.value)}
                  placeholder="e.g. EMP-001" />
              </div>
            </div>
          )}

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-login">
            <LogIn size={18} strokeWidth={2.2} />
            Sign In
          </button>
        </form>


      </div>
    </div>
  );
};

export default Login;
