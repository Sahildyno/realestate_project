import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFeaturedProperties, getPropertyStats } from '../utils/api';
import PropertyCard from '../components/PropertyCard';
import './Home.css';

const HERO_STATS = [
  { label: 'Properties Listed', key: 'totalProperties', icon: '🏛' },
  { label: 'Happy Clients', value: '', icon: '👥' },
  { label: 'Cities Covered', key: 'totalCities', icon: '🗺' },
  { label: 'Expert Agents', key: 'totalAgents', icon: '🏅' },
];

const PROPERTY_TYPES = [
  { type: 'Villa', icon: '🏰', desc: 'Exclusive estates & luxury villas' },
  { type: 'Apartment', icon: '🏢', desc: 'Modern city & premium flats' },
  { type: 'House', icon: '🏡', desc: 'Family homes & bungalows' },
  { type: 'Commercial', icon: '🏬', desc: 'Offices, shops & warehouses' },
  { type: 'Condo', icon: '🏙', desc: 'Contemporary condo living' },
  { type: 'Land', icon: '🌾', desc: 'Plots & development land' },
];

export default function Home() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [listingType, setListingType] = useState('Sale');

  useEffect(() => {
    Promise.all([getFeaturedProperties(), getPropertyStats()])
      .then(([fp, st]) => {
        setFeatured(fp.data.properties || []);
        setStats(st.data.stats || {});
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/properties?search=${search}&listingType=${listingType}`);
  };

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-overlay" />
          <img src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&q=80" alt="Luxury Home" className="hero-bg-img" />
        </div>
        <div className="container hero-content">
          <div className="hero-eyebrow">
            <span className="gold-dot"></span>
            <span>India's Most Trusted Luxury Real Estate</span>
          </div>
          <h1 className="hero-title">
            Find Your<br />
            <span className="hero-title-italic">Dream Property</span>
          </h1>
          <p className="hero-subtitle">
            Curated luxury homes, exclusive villas, and premium commercial spaces across India's most prestigious locations.
          </p>

          {/* Search Bar */}
          <form className="hero-search" onSubmit={handleSearch}>
            <div className="search-tabs">
              {['Sale','Rent','Lease'].map(t => (
                <button key={t} type="button"
                  className={`search-tab ${listingType === t ? 'active' : ''}`}
                  onClick={() => setListingType(t)}>{t}</button>
              ))}
            </div>
            <div className="search-bar">
              <div className="search-input-wrap">
                <span className="search-icon">🔍</span>
                <input
                  className="search-input"
                  placeholder="Search city, locality or property type..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-gold btn-lg search-btn">Search</button>
            </div>
          </form>

          {/* Quick links */}
          <div className="hero-quick-types">
            {['Mumbai', 'Pune', 'Bangalore', 'Gurgaon', 'Hyderabad'].map(city => (
              <button key={city} className="quick-tag"
                onClick={() => navigate(`/properties?search=${city}`)}>
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Stats */}
        <div className="hero-stats-bar">
          <div className="container hero-stats">
            {HERO_STATS.map((s, i) => (
              <div key={i} className="hero-stat">
                <span className="stat-icon">{s.icon}</span>
                <div>
                  <div className="stat-value">
                    {s.key ? (stats[s.key] ? `${stats[s.key]}+` : '...') : s.value}
                  </div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROPERTY TYPES */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="gold-line"></span>
            <h2 className="section-title">Browse by <em>Type</em></h2>
            <p className="section-subtitle">Explore our diverse portfolio of premium properties tailored to every lifestyle and investment goal.</p>
          </div>
          <div className="types-grid">
            {PROPERTY_TYPES.map(({ type, icon, desc }) => (
              <Link key={type} to={`/properties?type=${type}`} className="type-card">
                <div className="type-icon">{icon}</div>
                <h3 className="type-name">{type}</h3>
                <p className="type-desc">{desc}</p>
                <span className="type-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="gold-line"></span>
              <h2 className="section-title">Featured <em>Properties</em></h2>
            </div>
            <Link to="/properties?featured=true" className="btn btn-outline">View All →</Link>
          </div>
          {loading ? (
            <div className="flex-center" style={{ height: 300 }}>
              <div className="spinner"></div>
            </div>
          ) : featured.length > 0 ? (
            <div className="properties-grid">
              {featured.map(p => <PropertyCard key={p._id} property={p} />)}
            </div>
          ) : (
            <div className="empty-state">No featured properties yet.</div>
          )}
        </div>
      </section>

      {/* MARKET INSIGHTS */}
      <section className="section">
        <div className="container">
          <div className="insights-grid">
            <div className="insight-card insight-for-sale">
              <div className="insight-icon">🏷</div>
              <div className="insight-value">{stats.forSale || '...'}</div>
              <div className="insight-label">Properties for Sale</div>
              <Link to="/properties?listingType=Sale" className="insight-link">Explore →</Link>
            </div>
            <div className="insight-card insight-for-rent">
              <div className="insight-icon">🔑</div>
              <div className="insight-value">{stats.forRent || '...'}</div>
              <div className="insight-label">Properties for Rent</div>
              <Link to="/properties?listingType=Rent" className="insight-link">Explore →</Link>
            </div>
            <div className="insight-card insight-sold">
              <div className="insight-icon">✅</div>
              <div className="insight-value">{stats.sold || '...'}</div>
              <div className="insight-label">Deals Closed</div>
              <Link to="/properties" className="insight-link">Our Success →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', alignItems: 'center' }}>
            <span className="gold-line" style={{ margin: '0 auto 16px' }}></span>
            <h2 className="section-title">Why Choose <em>LuxEstate</em>?</h2>
          </div>
          <div className="why-grid">
            {[
              { icon: '🛡', title: 'Verified Listings', desc: 'Every property is verified by our team for authenticity and legal clarity.' },
              { icon: '🤝', title: 'Expert Agents', desc: 'Connect with certified agents who have deep local market knowledge.' },
              { icon: '⚡', title: 'Fast Process', desc: 'From search to keys — our streamlined process saves you time and effort.' },
              { icon: '💎', title: 'Premium Only', desc: 'We curate only premium and luxury properties for discerning buyers.' },
            ].map((item, i) => (
              <div key={i} className="why-card">
                <div className="why-icon">{item.icon}</div>
                <h3 className="why-title">{item.title}</h3>
                <p className="why-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-box">
            <div className="cta-bg" />
            <div className="cta-content">
              <h2 className="section-title">Ready to Find Your<br /><em>Perfect Property?</em></h2>
              <p>Join thousands of satisfied clients who found their dream home with LuxEstate.</p>
              <div className="cta-actions">
                <Link to="/properties" className="btn btn-gold btn-lg">Browse Properties</Link>
                <Link to="/register" className="btn btn-outline btn-lg">Become an Agent</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
