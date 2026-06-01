import React, { useState, useContext } from 'react';
import { CallsContext } from '../context/CallsContext';
import { AuthContext } from '../context/AuthContext';
import { X, PhoneCall, PhoneIncoming, PhoneOutgoing, User, Hash, Clock, FileText, CheckSquare, MapPin, ClipboardList } from 'lucide-react';
import '../styles/CallForm.css';

const CallForm = ({ onClose, callData = null }) => {
  const { user, users } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';
  const employees = users.filter((item) => item.role === 'employee');
  const initialFormData = callData ? {
    ...callData,
    customerName: callData.customerName || '',
    phoneNumber: callData.phoneNumber || '',
    customerAddress: callData.customerAddress || '',
    extraDetails: callData.extraDetails || callData.description || '',
    description: callData.extraDetails ? (callData.description || '') : '',
    callType: callData.callType || 'inbound',
    duration: callData.duration || '',
    status: callData.status || 'pending',
    employeeName: callData.employeeName || '',
    employeeId: callData.employeeId || '',
  } : {
    customerName: '',
    phoneNumber:  '',
    customerAddress: '',
    extraDetails: '',
    callType:     'inbound',
    description:  '',
    duration:     '',
    status:       'pending',
    employeeName: isAdmin ? '' : user?.name || '',
    employeeId:   isAdmin ? '' : user?.id   || '',
  };

  const [formData, setFormData] = useState(initialFormData);

  const { addCall, updateCall } = useContext(CallsContext);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!formData.customerName.trim()) e.customerName = 'Customer name is required';
    if (!formData.phoneNumber.trim())  e.phoneNumber  = 'Phone number is required';
    if (!formData.customerAddress.trim()) e.customerAddress = 'Customer address is required';
    if (!formData.duration || formData.duration <= 0) e.duration = 'Duration must be a positive number';
    if (isAdmin && !formData.employeeId.trim()) e.employeeId = 'Please assign an employee';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const payload = {
      ...formData,
      duration: parseInt(formData.duration, 10),
    };
    if (!isAdmin) { payload.employeeId = user.id; payload.employeeName = user.name; }

    callData ? updateCall(callData.id, payload) : addCall(payload);
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'employeeId') {
      const employee = employees.find((item) => item.id === value);
      setFormData((prev) => ({
        ...prev,
        employeeId: value,
        employeeName: employee?.name || '',
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="call-form-overlay">
      <div className="call-form-card">
        <div className="form-header">
          <div className="form-header-title">
            <PhoneCall size={18} strokeWidth={2} />
            <h3>{callData ? 'Edit Call Record' : 'New Call Record'}</h3>
          </div>
          <button className="btn-close" onClick={onClose} title="Close">
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="customerName">
              <User size={13} /> Customer Name <span className="req">*</span>
            </label>
            <input id="customerName" type="text" name="customerName"
              value={formData.customerName} onChange={handleChange}
              placeholder="Enter customer name"
              className={errors.customerName ? 'error' : ''} />
            {errors.customerName && <span className="error-text">{errors.customerName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">
              <PhoneCall size={13} /> Phone Number <span className="req">*</span>
            </label>
            <input id="phoneNumber" type="tel" name="phoneNumber"
              value={formData.phoneNumber} onChange={handleChange}
              placeholder="+1 234 567 8900"
              className={errors.phoneNumber ? 'error' : ''} />
            {errors.phoneNumber && <span className="error-text">{errors.phoneNumber}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="customerAddress">
              <MapPin size={13} /> Customer Address <span className="req">*</span>
            </label>
            <input id="customerAddress" type="text" name="customerAddress"
              value={formData.customerAddress} onChange={handleChange}
              placeholder="Enter customer address"
              className={errors.customerAddress ? 'error' : ''} />
            {errors.customerAddress && <span className="error-text">{errors.customerAddress}</span>}
          </div>

          {isAdmin && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="employeeId">
                  <User size={13} /> Assign Employee <span className="req">*</span>
                </label>
                <select id="employeeId" name="employeeId"
                  value={formData.employeeId} onChange={handleChange}
                  className={errors.employeeId ? 'error' : ''}>
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} ({employee.id})
                    </option>
                  ))}
                </select>
                {errors.employeeId && <span className="error-text">{errors.employeeId}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="employeeCode">
                  <Hash size={13} /> Employee ID
                </label>
                <input id="employeeCode" type="text" value={formData.employeeId}
                  placeholder="e.g. EMP-001" readOnly />
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="callType">
                {formData.callType === 'inbound'
                  ? <PhoneIncoming size={13} />
                  : <PhoneOutgoing size={13} />} Call Type
              </label>
              <select name="callType" value={formData.callType} onChange={handleChange}>
                <option value="inbound">Inbound</option>
                <option value="outbound">Outbound</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="duration">
                <Clock size={13} /> Duration (min) <span className="req">*</span>
              </label>
              <input id="duration" type="number" name="duration"
                value={formData.duration} onChange={handleChange}
                placeholder="0" min="1"
                className={errors.duration ? 'error' : ''} />
              {errors.duration && <span className="error-text">{errors.duration}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="status">
              <CheckSquare size={13} /> Status
            </label>
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="missed">Missed</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="extraDetails">
              <ClipboardList size={13} /> Extra Details
            </label>
            <textarea id="extraDetails" name="extraDetails"
              value={formData.extraDetails} onChange={handleChange}
              placeholder="Notes, landmark, issue summary, or any extra customer details..." rows="3" />
          </div>

          <div className="form-group">
            <label htmlFor="description">
              <FileText size={13} /> Internal Description
            </label>
            <textarea id="description" name="description"
              value={formData.description} onChange={handleChange}
              placeholder="Optional internal notes..." rows="2" />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              <X size={15} /> Cancel
            </button>
            <button type="submit" className="btn-primary">
              <CheckSquare size={15} /> {callData ? 'Update Call' : 'Create Call'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CallForm;
