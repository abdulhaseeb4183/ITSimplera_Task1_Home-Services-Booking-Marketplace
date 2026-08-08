import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, ShieldCheck, Phone, Mail, Award, Clock, ArrowLeft } from 'lucide-react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import AvailabilityCalendar from '../components/AvailabilityCalendar';
import BookingModal from '../components/BookingModal';

export const ServiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [service, setService] = useState(null);
  const [slots, setSlots] = useState([]);
  const [reviewsData, setReviewsData] = useState({ reviews: [], stats: {} });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: serviceData } = await API.get(`/services/${id}`);
        setService(serviceData);

        const { data: slotsData } = await API.get(`/availability/${id}`);
        setSlots(slotsData || []);

        if (serviceData.providerId?._id) {
          const { data: revData } = await API.get(`/reviews/${serviceData.providerId._id}`);
          setReviewsData(revData || { reviews: [], stats: {} });
        }
      } catch (error) {
        console.error('Error loading service detail:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleBookNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role === 'provider') {
      alert('Provider accounts cannot book services. Please log in as a customer.');
      return;
    }
    if (!selectedSlot) {
      alert('Please select an available appointment time slot from the calendar first.');
      return;
    }
    setIsModalOpen(true);
  };

  const handleBookingSuccess = (bookingData) => {
    setIsModalOpen(false);
    setBookingSuccess(true);
    // Refresh slots
    API.get(`/availability/${id}`).then(({ data }) => setSlots(data || []));
  };

  if (loading) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Loading service details...</div>;
  if (!service) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Service listing not found.</div>;

  const provider = service.providerId || {};

  return (
    <div className="container" style={{ marginTop: '2rem', marginBottom: '4rem' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1.5rem', padding: '0.4rem 0.85rem' }}>
        <ArrowLeft size={16} /> Back to Search
      </button>

      {bookingSuccess && (
        <div className="glass-card" style={{ padding: '1.5rem', backgroundColor: '#ecfdf5', border: '1px solid #10b981', marginBottom: '2rem', textAlign: 'center' }}>
          <h3 style={{ color: '#065f46', margin: 0 }}>🎉 Booking Request Sent Successfully!</h3>
          <p style={{ color: '#047857', marginTop: '0.4rem' }}>
            The provider has received your appointment request. Track status under <strong>My Bookings</strong>.
          </p>
          <button onClick={() => navigate('/my-bookings')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            View My Bookings
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Left Column: Service & Provider Bio */}
        <div>
          <div className="glass-card" style={{ padding: '0', overflow: 'hidden', marginBottom: '2rem' }}>
            {service.imageUrl && (
              <div style={{ height: '240px', width: '100%', overflow: 'hidden', position: 'relative' }}>
                <img
                  src={service.imageUrl}
                  alt={service.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}
            <div style={{ padding: '2rem' }}>
              <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
                {service.category}
              </span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.85rem', lineHeight: 1.2 }}>
              {service.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#4f46e5' }}>
                ${service.rateAmount} <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>/{service.rateType}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.9rem', color: '#64748b' }}>
                <MapPin size={16} color="#4f46e5" /> {service.serviceArea}
              </div>
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', color: '#0f172a' }}>Service Overview</h4>
            <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              {service.description}
            </p>
          </div>
        </div>

          {/* Provider Card */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>Provider Profile</h3>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
              <img
                src={provider.profilePicUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={provider.name}
                style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #4f46e5' }}
              />
              <div>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {provider.name} <ShieldCheck size={18} color="#4f46e5" />
                </h4>
                <RatingStars rating={provider.rating || 5} totalReviews={provider.totalReviews || 0} />
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem' }}>{provider.bio || 'Professional home service specialist.'}</p>
          </div>
        </div>

        {/* Right Column: Availability Calendar & Reviews */}
        <div>
          <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
            <AvailabilityCalendar slots={slots} selectedSlot={selectedSlot} onSelectSlot={setSelectedSlot} />

            <button
              onClick={handleBookNow}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.5rem', padding: '0.9rem' }}
            >
              Request Appointment Now
            </button>
          </div>

          {/* Reviews Breakdown */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>
              Customer Reviews ({reviewsData.reviews.length})
            </h3>

            {reviewsData.reviews.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No reviews yet for this provider.</p>
            ) : (
              reviewsData.reviews.map((rev) => (
                <div key={rev._id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                      {rev.customerId?.name || 'Verified Customer'}
                    </span>
                    <RatingStars rating={rev.rating} size={14} />
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <BookingModal
          service={service}
          slot={selectedSlot}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

export default ServiceDetail;
