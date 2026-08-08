import React, { useState, useEffect } from 'react';
import { Search, Filter, Wrench, Zap, Sparkles, Wind, Hammer, Paintbrush, ShieldCheck, Star } from 'lucide-react';
import API from '../services/api';
import ServiceCard from '../components/ServiceCard';

const CATEGORIES = [
  { id: 'all', label: 'All Services', icon: Sparkles },
  { id: 'electrical', label: 'Electrical', icon: Zap },
  { id: 'plumbing', label: 'Plumbing', icon: Wrench },
  { id: 'cleaning', label: 'Cleaning', icon: Sparkles },
  { id: 'ac repair', label: 'AC Repair', icon: Wind },
  { id: 'carpentry', label: 'Carpentry', icon: Hammer },
  { id: 'painting', label: 'Painting', icon: Paintbrush }
];

export const Home = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [area, setArea] = useState('');
  const [sort, setSort] = useState('newest');

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        category: category !== 'all' ? category : undefined,
        area: area || undefined,
        sort: sort === 'price_asc' || sort === 'price_desc' ? sort : undefined
      };
      const { data } = await API.get('/services', { params });
      setServices(data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [category, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchServices();
  };

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          color: '#ffffff',
          padding: '4.5rem 0 5rem 0',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <span className="badge badge-primary" style={{ backgroundColor: 'rgba(79, 70, 229, 0.25)', color: '#a5b4fc', border: '1px solid rgba(165, 180, 252, 0.3)', marginBottom: '1.25rem' }}>
            <ShieldCheck size={16} /> Certified & Vetted Local Service Pros
          </span>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-1px', marginBottom: '1rem', lineHeight: 1.15 }}>
            Professional Home Services <br />
            <span style={{ background: 'linear-gradient(135deg, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              At Your Doorstep
            </span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#94a3b8', maxWidth: '650px', margin: '0 auto 2.5rem auto' }}>
            Book licensed electricians, expert plumbers, deep cleaners, and AC specialists with real-time appointment availability.
          </p>

          {/* Hero Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              maxWidth: '750px',
              margin: '0 auto',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '0.6rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', gap: '0.5rem', paddingLeft: '0.75rem' }}>
              <Search size={20} color="#64748b" />
              <input
                type="text"
                placeholder="Search plumbing, wiring, cleaning..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem', color: '#0f172a' }}
              />
            </div>

            <div style={{ flex: 1, minWidth: '160px', display: 'flex', alignItems: 'center', gap: '0.5rem', borderLeft: '1px solid #e2e8f0', paddingLeft: '0.75rem' }}>
              <Filter size={18} color="#64748b" />
              <input
                type="text"
                placeholder="Service Area / City"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem', color: '#0f172a' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem 1.75rem', borderRadius: '12px' }}>
              Find Experts
            </button>
          </form>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container" style={{ marginTop: '3.5rem' }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '2rem' }}>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 1.25rem',
                  borderRadius: '9999px',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  whiteSpace: 'nowrap',
                  backgroundColor: isActive ? '#4f46e5' : '#ffffff',
                  color: isActive ? '#ffffff' : '#475569',
                  border: isActive ? '1px solid #4f46e5' : '1px solid #e2e8f0',
                  boxShadow: isActive ? '0 4px 12px rgba(79, 70, 229, 0.25)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={16} /> {cat.label}
              </button>
            );
          })}
        </div>

        {/* Section Header & Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Available Service Providers</h2>
            <p style={{ fontSize: '0.9rem', color: '#64748b' }}>Browse verified listings and check instant appointment slots</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Sort By:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
            >
              <option value="newest">Newest Listings</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Loading services...</div>
        ) : services.length === 0 ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
            <h3>No service listings found</h3>
            <p style={{ marginTop: '0.5rem' }}>Try adjusting your search query or selecting another category.</p>
          </div>
        ) : (
          <div className="grid-cards">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
