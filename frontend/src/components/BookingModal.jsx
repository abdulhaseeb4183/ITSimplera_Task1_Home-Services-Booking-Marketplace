import React, { useState, useContext } from 'react';
import { X, Calendar, MapPin, DollarSign, CheckCircle2 } from 'lucide-react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

export const BookingModal = ({ service, slot, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!service || !slot) return null;

  const startDate = new Date(slot.startTime);
  const endDate = new Date(slot.endTime);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Service address is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data } = await API.post('/bookings', {
        serviceId: service._id,
        slotId: slot._id,
        address,
        notes
      });
      onSuccess(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit booking request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content fade-in">
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', color: '#64748b' }}
        >
          <X size={22} />
        </button>

        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>
          Confirm Service Booking
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>
          Review slot summary and enter your service location address.
        </p>

        {error && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '0.6rem', marginBottom: '1rem', justifyContent: 'center' }}>
            {error}
          </div>
        )}

        {/* Service Summary Card */}
        <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem' }}>
            {service.title}
          </h4>
          <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
            <Calendar size={15} color="#4f46e5" />
            {startDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} @ {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#4f46e5', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            Rate: ${service.rateAmount} ({service.rateType})
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Service Address *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 123 Main Street, Apt 4B, City"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Special Instructions / Notes (Optional)</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="Provide additional access instructions or specific issues to address..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'Submitting...' : 'Confirm Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
