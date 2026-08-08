import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, ArrowRight, ShieldCheck } from 'lucide-react';
import RatingStars from './RatingStars';
import API from '../services/api';

export const ServiceCard = ({ service, isFavoriteInitial = false, onFavoriteToggle }) => {
  const [isFavorite, setIsFavorite] = useState(isFavoriteInitial);
  const provider = service.providerId || {};

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (provider._id) {
        const { data } = await API.post(`/users/favorites/${provider._id}`);
        setIsFavorite(data.isFavorite);
        if (onFavoriteToggle) onFavoriteToggle(provider._id, data.isFavorite);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0', overflow: 'hidden', position: 'relative' }}>
      {/* Service Image Banner */}
      {service.imageUrl && (
        <div style={{ height: '160px', width: '100%', overflow: 'hidden', position: 'relative' }}>
          <img
            src={service.imageUrl}
            alt={service.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15,23,42,0.4), transparent)' }} />
        </div>
      )}

      <button
        onClick={handleFavoriteClick}
        style={{
          position: 'absolute',
          top: '0.85rem',
          right: '0.85rem',
          backgroundColor: '#ffffff',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
          color: isFavorite ? '#ef4444' : '#94a3b8',
          zIndex: 2
        }}
        title={isFavorite ? 'Remove from saved' : 'Save provider'}
      >
        <Heart size={18} fill={isFavorite ? '#ef4444' : 'none'} />
      </button>

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Provider Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1rem' }}>
          <img
            src={provider.profilePicUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt={provider.name}
            style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #4f46e5' }}
          />
          <div>
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {provider.name || 'Verified Provider'}
              <ShieldCheck size={15} color="#4f46e5" />
            </h4>
            <RatingStars rating={provider.rating || 5} totalReviews={provider.totalReviews || 0} />
          </div>
        </div>

        {/* Service Details */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <span className="badge badge-primary" style={{ width: 'fit-content', marginBottom: '0.5rem' }}>
            {service.category}
          </span>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem', lineHeight: 1.3 }}>
            {service.title}
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {service.description}
          </p>

          <div style={{ marginTop: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#64748b', marginBottom: '0.85rem' }}>
              <MapPin size={15} color="#4f46e5" /> {service.serviceArea}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.85rem', borderTop: '1px solid #f1f5f9' }}>
              <div>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#4f46e5' }}>
                  ${service.rateAmount}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '0.2rem' }}>
                  /{service.rateType}
                </span>
              </div>

              <Link to={`/services/${service._id}`} className="btn btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                View & Book <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
