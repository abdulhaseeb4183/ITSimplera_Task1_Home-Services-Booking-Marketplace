import React, { useState, useEffect } from 'react';
import { Heart, ShieldCheck } from 'lucide-react';
import API from '../services/api';
import RatingStars from '../components/RatingStars';

export const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const { data } = await API.get('/users/favorites');
        setFavorites(data || []);
      } catch (error) {
        console.error('Error fetching favorites:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  return (
    <div className="container" style={{ marginTop: '2.5rem', marginBottom: '4rem' }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>Saved Providers Wishlist</h1>
      <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '2rem' }}>Quickly access your bookmarked home service professionals.</p>

      {loading ? (
        <div>Loading saved providers...</div>
      ) : favorites.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
          <Heart size={36} color="#94a3b8" style={{ marginBottom: '1rem' }} />
          <h3>No saved providers yet</h3>
          <p style={{ marginTop: '0.5rem' }}>Click the heart icon on any provider card to bookmark them.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {favorites.map((prov) => (
            <div key={prov._id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <img
                src={prov.profilePicUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={prov.name}
                style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #4f46e5' }}
              />
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  {prov.name} <ShieldCheck size={16} color="#4f46e5" />
                </h3>
                <RatingStars rating={prov.rating || 5} totalReviews={prov.totalReviews || 0} />
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.3rem' }}>{prov.bio}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
