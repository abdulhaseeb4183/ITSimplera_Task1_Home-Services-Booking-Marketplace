import React from 'react';
import { Star } from 'lucide-react';

export const RatingStars = ({ rating = 5, size = 16, totalReviews }) => {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
      {stars.map((star) => (
        <Star
          key={star}
          size={size}
          fill={star <= Math.round(rating) ? '#f59e0b' : 'none'}
          color={star <= Math.round(rating) ? '#f59e0b' : '#cbd5e1'}
          strokeWidth={1.5}
        />
      ))}
      <span style={{ marginLeft: '0.25rem', fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
        {Number(rating).toFixed(1)}
      </span>
      {totalReviews !== undefined && (
        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
          ({totalReviews})
        </span>
      )}
    </div>
  );
};

export default RatingStars;
