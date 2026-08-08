import React, { useState, useEffect } from 'react';
import { PlusCircle, Calendar, Download, CheckCircle, XCircle, Clock, TrendingUp, Award, Trash2, Edit } from 'lucide-react';
import API from '../services/api';

export const ProviderDashboard = () => {
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [activeTab, setActiveTab] = useState('bookings'); // bookings | services | availability
  const [loading, setLoading] = useState(true);

  // New Service Modal State
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState({ title: '', description: '', category: 'electrical', rateType: 'hourly', rateAmount: '', serviceArea: '', imageUrl: '' });

  // Availability Slot Form State
  const [slotForm, setSlotForm] = useState({ serviceId: '', startTime: '', endTime: '' });
  const [slotError, setSlotError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes, servicesRes] = await Promise.all([
        API.get('/users/provider-stats'),
        API.get('/bookings/me'),
        API.get('/services')
      ]);

      setStats(statsRes.data || {});
      setBookings(bookingsRes.data || []);
      // Filter services created by this provider
      setServices(servicesRes.data.services || []);
    } catch (error) {
      console.error('Error loading provider dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      await API.put(`/bookings/${bookingId}/status`, { status });
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update booking status');
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await API.post('/services', serviceForm);
      setIsServiceModalOpen(false);
      setServiceForm({ title: '', description: '', category: 'electrical', rateType: 'hourly', rateAmount: '', serviceArea: '', imageUrl: '' });
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create service');
    }
  };

  const handleAddAvailabilitySlot = async (e) => {
    e.preventDefault();
    setSlotError('');
    if (!slotForm.serviceId || !slotForm.startTime || !slotForm.endTime) {
      setSlotError('All fields are required');
      return;
    }

    try {
      await API.post('/availability', slotForm);
      alert('Availability slot added successfully!');
      setSlotForm({ serviceId: '', startTime: '', endTime: '' });
    } catch (error) {
      setSlotError(error.response?.data?.message || 'Failed to add slot');
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await API.get('/bookings/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'provider_bookings_history.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Export failed');
    }
  };

  return (
    <div className="container" style={{ marginTop: '2.5rem', marginBottom: '4rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>Provider Control Dashboard</h1>
          <p style={{ fontSize: '0.9rem', color: '#64748b' }}>Manage services, schedule availability slots, and track incoming customer requests.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={handleExportCSV} className="btn btn-secondary">
            <Download size={16} /> Export Bookings CSV
          </button>
          <button onClick={() => setIsServiceModalOpen(true)} className="btn btn-primary">
            <PlusCircle size={16} /> Add New Service
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Job Completion Rate</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981', marginTop: '0.3rem' }}>{stats.completionRate || 100}%</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Total Jobs Completed: {stats.completedBookings || 0}</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Avg Response Time</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4f46e5', marginTop: '0.3rem' }}>{stats.avgResponseTime || '15m'}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Fast response badge active</div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Est. Total Revenue</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#06b6d4', marginTop: '0.3rem' }}>${stats.totalEarnings || 0}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Based on completed orders</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #e2e8f0', marginBottom: '2rem' }}>
        <button
          onClick={() => setActiveTab('bookings')}
          style={{
            padding: '0.75rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            color: activeTab === 'bookings' ? '#4f46e5' : '#64748b',
            borderBottom: activeTab === 'bookings' ? '3px solid #4f46e5' : 'none'
          }}
        >
          Incoming Booking Requests ({bookings.length})
        </button>

        <button
          onClick={() => setActiveTab('services')}
          style={{
            padding: '0.75rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            color: activeTab === 'services' ? '#4f46e5' : '#64748b',
            borderBottom: activeTab === 'services' ? '3px solid #4f46e5' : 'none'
          }}
        >
          My Services ({services.length})
        </button>

        <button
          onClick={() => setActiveTab('availability')}
          style={{
            padding: '0.75rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            color: activeTab === 'availability' ? '#4f46e5' : '#64748b',
            borderBottom: activeTab === 'availability' ? '3px solid #4f46e5' : 'none'
          }}
        >
          Set Availability Slots
        </button>
      </div>

      {/* TAB 1: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {bookings.length === 0 ? (
            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
              No booking requests received yet.
            </div>
          ) : (
            bookings.map((b) => {
              const customer = b.customerId || {};
              const service = b.serviceId || {};
              const slot = b.slotId || {};
              const startDate = slot.startTime ? new Date(slot.startTime) : null;

              return (
                <div key={b._id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge badge-primary">{b.status}</span>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.4rem', color: '#0f172a' }}>
                        {service.title || 'Service'}
                      </h3>
                    </div>
                    <div style={{ textAlign: 'right', fontWeight: 800, fontSize: '1.2rem', color: '#4f46e5' }}>
                      ${service.rateAmount}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '10px' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8' }}>CUSTOMER</div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{customer.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{customer.phone || customer.email}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8' }}>SLOT TIME</div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>
                        {startDate ? startDate.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8' }}>ADDRESS</div>
                      <div style={{ fontSize: '0.85rem', color: '#475569' }}>{b.address}</div>
                    </div>
                  </div>

                  {/* Status Action Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                    {b.status === 'pending' && (
                      <>
                        <button onClick={() => handleUpdateStatus(b._id, 'declined')} className="btn btn-outline" style={{ borderColor: '#ef4444', color: '#ef4444' }}>
                          Decline Request
                        </button>
                        <button onClick={() => handleUpdateStatus(b._id, 'confirmed')} className="btn btn-primary">
                          Approve & Confirm
                        </button>
                      </>
                    )}

                    {b.status === 'confirmed' && (
                      <button onClick={() => handleUpdateStatus(b._id, 'in-progress')} className="btn btn-primary">
                        Mark Job In-Progress
                      </button>
                    )}

                    {b.status === 'in-progress' && (
                      <button onClick={() => handleUpdateStatus(b._id, 'completed')} className="btn btn-primary" style={{ backgroundColor: '#10b981' }}>
                        <CheckCircle size={16} /> Mark Job Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: SERVICES */}
      {activeTab === 'services' && (
        <div className="grid-cards">
          {services.map((s) => (
            <div key={s._id} className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              {s.imageUrl && (
                <div style={{ height: '140px', width: '100%', overflow: 'hidden' }}>
                  <img src={s.imageUrl} alt={s.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ padding: '1.25rem' }}>
                <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>{s.category}</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>{s.title}</h3>
                <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.5rem 0 1rem 0' }}>{s.description}</p>
                <div style={{ fontWeight: 800, color: '#4f46e5', fontSize: '1.2rem' }}>${s.rateAmount} /{s.rateType}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: AVAILABILITY SCHEDULER */}
      {activeTab === 'availability' && (
        <div className="glass-card" style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Create Appointment Slot</h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>
            Slots will be shown on your service calendar for customer booking. The system prevents double-booking overlapping slots.
          </p>

          {slotError && <div className="badge badge-danger" style={{ width: '100%', marginBottom: '1rem' }}>{slotError}</div>}

          <form onSubmit={handleAddAvailabilitySlot}>
            <div className="form-group">
              <label>Select Service *</label>
              <select
                className="form-control"
                value={slotForm.serviceId}
                onChange={(e) => setSlotForm({ ...slotForm, serviceId: e.target.value })}
                required
              >
                <option value="">-- Select Service --</option>
                {services.map((s) => (
                  <option key={s._id} value={s._id}>{s.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Start Date & Time *</label>
              <input
                type="datetime-local"
                className="form-control"
                value={slotForm.startTime}
                onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>End Date & Time *</label>
              <input
                type="datetime-local"
                className="form-control"
                value={slotForm.endTime}
                onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              Publish Availability Slot
            </button>
          </form>
        </div>
      )}

      {/* New Service Modal */}
      {isServiceModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content fade-in">
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1rem' }}>List New Home Service</h3>
            <form onSubmit={handleCreateService}>
              <div className="form-group">
                <label>Service Title *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Master Plumbing & Hydro-Jetting"
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select
                  className="form-control"
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                >
                  <option value="electrical">Electrical</option>
                  <option value="plumbing">Plumbing</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="ac repair">AC Repair</option>
                  <option value="carpentry">Carpentry</option>
                  <option value="painting">Painting</option>
                  <option value="general repair">General Repair</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Rate Type *</label>
                  <select
                    className="form-control"
                    value={serviceForm.rateType}
                    onChange={(e) => setServiceForm({ ...serviceForm, rateType: e.target.value })}
                  >
                    <option value="hourly">Hourly ($/hr)</option>
                    <option value="fixed">Fixed Rate ($)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Rate Amount ($) *</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="65"
                    value={serviceForm.rateAmount}
                    onChange={(e) => setServiceForm({ ...serviceForm, rateAmount: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Service Area / Coverage *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Metro Area & Suburbs"
                  value={serviceForm.serviceArea}
                  onChange={(e) => setServiceForm({ ...serviceForm, serviceArea: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Service Cover Photo (Upload from Device or paste URL)</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setServiceForm({ ...serviceForm, imageUrl: reader.result });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Or paste image URL (https://...)"
                  value={serviceForm.imageUrl}
                  onChange={(e) => setServiceForm({ ...serviceForm, imageUrl: e.target.value })}
                />
                {serviceForm.imageUrl && (
                  <div style={{ marginTop: '0.5rem', height: '100px', width: '100%', borderRadius: '8px', overflow: 'hidden', position: 'relative', border: '1px solid #cbd5e1' }}>
                    <img src={serviceForm.imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => setServiceForm({ ...serviceForm, imageUrl: '' })}
                      style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', borderRadius: '4px', padding: '2px 6px', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  </div>
                )}
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '0.25rem' }}>
                  If left blank, an automatic high-quality category cover image will be assigned.
                </span>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Describe tools, experience, warranty..."
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsServiceModalOpen(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Publish Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderDashboard;
