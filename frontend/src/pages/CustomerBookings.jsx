import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, Star, AlertCircle, MessageSquare } from 'lucide-react';
import API from '../services/api';
import RatingStars from '../components/RatingStars';

export const CustomerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModalBooking, setReviewModalBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/bookings/me');
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const reason = prompt('Please enter cancellation reason:');
    if (reason === null) return;

    try {
      await API.put(`/bookings/${bookingId}/status`, {
        status: 'cancelled',
        cancellationReason: reason
      });
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setReviewError('Please write a short review comment.');
      return;
    }

    setSubmittingReview(true);
    setReviewError('');

    try {
      await API.post('/reviews', {
        bookingId: reviewModalBooking._id,
        rating,
        comment
      });
      setReviewModalBooking(null);
      fetchBookings();
    } catch (error) {
      setReviewError(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed': return <span className="badge badge-success">Confirmed</span>;
      case 'in-progress': return <span className="badge badge-info">In Progress</span>;
      case 'completed': return <span className="badge badge-primary">Completed</span>;
      case 'declined': return <span className="badge badge-danger">Declined</span>;
      case 'cancelled': return <span className="badge badge-danger">Cancelled</span>;
      default: return <span className="badge badge-warning">Pending Approval</span>;
    }
  };

  return (
    <div className="container" style={{ marginTop: '2.5rem', marginBottom: '4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>My Appointment Bookings</h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b' }}>Track status of home service requests and submit reviews after completion.</p>
      </div>

      {loading ? (
        <div>Loading your bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          <Calendar size={36} color="#94a3b8" style={{ marginBottom: '1rem' }} />
          <h3>No bookings requested yet</h3>
          <p style={{ marginTop: '0.5rem' }}>Browse services and pick an appointment slot to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {bookings.map((b) => {
            const service = b.serviceId || {};
            const provider = b.providerId || {};
            const slot = b.slotId || {};
            const startDate = slot.startTime ? new Date(slot.startTime) : null;

            return (
              <div key={b._id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                      {getStatusBadge(b.status)}
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>ID: {b._id.slice(-6)}</span>
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      {service.title || 'Home Service'}
                    </h3>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#4f46e5' }}>
                      ${service.rateAmount || 0}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{service.rateType || 'rate'}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '10px' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Provider</div>
                    <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' }}>{provider.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{provider.phone}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Scheduled Time</div>
                    <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock size={15} color="#4f46e5" />
                      {startDate ? startDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Location</div>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.2rem' }}>{b.address}</div>
                  </div>
                </div>

                {b.cancellationReason && (
                  <div className="badge badge-danger" style={{ width: '100%', justifyContent: 'flex-start', padding: '0.5rem 0.75rem' }}>
                    Cancellation info: {b.cancellationReason}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  {['pending', 'confirmed'].includes(b.status) && (
                    <button onClick={() => handleCancelBooking(b._id)} className="btn btn-outline" style={{ borderColor: '#ef4444', color: '#ef4444', fontSize: '0.85rem' }}>
                      Cancel Request
                    </button>
                  )}

                  {b.status === 'completed' && (
                    <button onClick={() => setReviewModalBooking(b)} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                      <Star size={16} /> Leave Review & Rating
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {reviewModalBooking && (
        <div className="modal-overlay">
          <div className="modal-content fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Leave a Verified Service Review</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Rate your experience for <strong>{reviewModalBooking.serviceId?.title}</strong> with provider <strong>{reviewModalBooking.providerId?.name}</strong>.
            </p>

            {reviewError && <div className="badge badge-danger" style={{ width: '100%', marginBottom: '1rem' }}>{reviewError}</div>}

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label>Rating (1 to 5 Stars)</label>
                <select className="form-control" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                  <option value={5}>⭐⭐⭐⭐⭐ (5/5) - Excellent</option>
                  <option value={4}>⭐⭐⭐⭐ (4/5) - Very Good</option>
                  <option value={3}>⭐⭐⭐ (3/5) - Average</option>
                  <option value={2}>⭐⭐ (2/5) - Poor</option>
                  <option value={1}>⭐ (1/5) - Terrible</option>
                </select>
              </div>

              <div className="form-group">
                <label>Comment</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="Share details about punctuality, quality of work, cleanliness..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setReviewModalBooking(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submittingReview}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerBookings;
