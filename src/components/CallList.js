import React, { useState, useContext } from 'react';
import { CallsContext } from '../context/CallsContext';
import { AuthContext } from '../context/AuthContext';
import CallForm from './CallForm';
import { Pencil, Trash2 } from 'lucide-react';
import '../styles/CallList.css';

const STATUS_CLASS = {
  completed: 'status-completed',
  'in-progress': 'status-in-progress',
  pending: 'status-pending',
  missed: 'status-missed',
};

const CallList = ({ calls, isEditable = true }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const { deleteCall } = useContext(CallsContext);
  const { user } = useContext(AuthContext);
  const showEmployee = user?.role !== 'employee';
  const canDelete = isEditable && user?.role !== 'employee';

  const handleEdit = (call) => {
    setEditingId(call.id);
    setEditData(call);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this call record?')) deleteCall(id);
  };

  const handleClose = () => {
    setEditingId(null);
    setEditData(null);
  };

  if (calls.length === 0) {
    return (
      <div className="no-calls">
        <span className="no-calls-icon">Tasks</span>
        <p>No call records found</p>
      </div>
    );
  }

  return (
    <>
      {editingId && editData && <CallForm callData={editData} onClose={handleClose} />}

      <div className="calls-list">
        <table className="calls-table">
          <thead>
            <tr>
              {showEmployee && <th>Employee</th>}
              <th>Customer</th>
              <th>Phone</th>
              <th>Extra</th>
              <th>Type</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Date</th>
              {isEditable && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {calls.map((call) => (
              <tr key={call.id}>
                {showEmployee && <td>{call.employeeName || 'Unassigned'}</td>}
                <td>
                  <div className="customer-cell">
                    <strong>{call.customerName || 'Unnamed customer'}</strong>
                    <span>{call.customerAddress || 'Address not provided'}</span>
                  </div>
                </td>
                <td>{call.phoneNumber || '-'}</td>
                <td>{call.extraDetails || call.description || '-'}</td>
                <td>
                  <span className={`badge badge-${call.callType}`}>
                    {call.callType === 'inbound' ? 'Inbound' : 'Outbound'}
                  </span>
                </td>
                <td>{call.duration} min</td>
                <td>
                  <span className={`badge ${STATUS_CLASS[call.status] || ''}`}>
                    {call.status.replace('-', ' ')}
                  </span>
                </td>
                <td>{new Date(call.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                {isEditable && (
                  <td className="actions">
                    <button className="btn-small btn-edit" onClick={() => handleEdit(call)} title="Edit">
                      <Pencil size={13} strokeWidth={2.5} /> Edit
                    </button>
                    {canDelete && (
                      <button className="btn-small btn-delete" onClick={() => handleDelete(call.id)} title="Delete">
                        <Trash2 size={13} strokeWidth={2.5} /> Delete
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CallList;
