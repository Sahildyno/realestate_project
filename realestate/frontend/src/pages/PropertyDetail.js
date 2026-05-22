import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProperty, sendInquiry, saveProperty, deleteProperty } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './PropertyDetail.css';

const fmt = (price) => {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
};

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [saved, setSaved] = useState(false);
  const [inquiry, setInquiry] = useState({ name: user?.name || '', email: user?.email || '', phone: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getProperty(id)
      .then(res => {
        setProperty(res.data.property);
        setSaved(user?.savedProperties?.includes(id));
      })
      .catch(() => navigate('/properties'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!user) { toast.info('Please login to save'); return; }
    try {
      await saveProperty(id);
      setSaved(!saved);
      toast.success(saved ? 'Removed from saved' : 'Property saved!');
    } catch { toast.error('Error saving property'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this property permanently?')) return;
    try {
      await deleteProperty(id);
      toast.success('Property deleted');
      navigate('/dashboard');
    } catch { toast.error('Failed to delete'); }
  };

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!inquiry.name || !inquiry.email || !inquiry.message) { toast.error('Please fill all fields'); return; }
    setSending(true);
    try {
      await sendInquiry({ ...inquiry, property: id });
      toast.success('Inquiry sent! The agent will contact you soon.');
      setInquiry(prev => ({ ...prev, phone: '', message: '' }));
    } catch { toast.error('Failed to send inquiry'); }
    finally { setSending(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!property) return null;

  const imgs = property.images?.length > 0
    ? property.images
    : [{ url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800' }];

  const isOwner = user && (property.agent?._id === user.id || user.role === 'admin');

  return (
    <div className="detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link> / <Link to="/properties">Properties</Link> / <span>{property.title}</span>
        </div>

        <div className="detail-layout">
          {/* LEFT COLUMN */}
          <div className="detail-main">
            {/* Gallery */}
            <div className="gallery">
              <div className="gallery-main">
                <img src={imgs[activeImg]?.url} alt={property.title} className="gallery-img" />
                <div className="gallery-badges">
                  <span className={`badge ${property.listingType === 'Sale' ? 'badge-gold' : 'badge-blue'}`}>For {property.listingType}</span>
                  {property.featured && <span className="badge badge-gold">⭐ Featured</span>}
                  <span className={`badge ${property.status === 'Available' ? 'badge-green' : 'badge-red'}`}>{property.status}</span>
                </div>
              </div>
              {imgs.length > 1 && (
                <div className="gallery-thumbs">
                  {imgs.map((img, i) => (
                    <button key={i} className={`gallery-thumb ${activeImg === i ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                      <img src={img.url} alt={`View ${i+1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Header */}
            <div className="detail-header">
              <div className="detail-title-row">
                <div>
                  <h1 className="detail-title">{property.title}</h1>
                  <p className="detail-location">📍 {property.address.street}, {property.address.city}, {property.address.state}</p>
                </div>
                <div className="detail-price-col">
                  <div className="detail-price">{fmt(property.price)}</div>
                  {property.priceUnit !== 'total' && <span className="detail-price-unit">/{property.priceUnit === 'per_month' ? 'month' : 'year'}</span>}
                </div>
              </div>
              <div className="detail-actions">
                <button className={`btn ${saved ? 'btn-danger' : 'btn-ghost'} btn-sm`} onClick={handleSave}>
                  {saved ? '♥ Saved' : '♡ Save'}
                </button>
                {isOwner && (
                  <>
                    <Link to={`/edit-property/${id}`} className="btn btn-outline btn-sm">✏ Edit</Link>
                    <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
                  </>
                )}
              </div>
            </div>

            {/* Key Features */}
            <div className="features-bar">
              {property.features.bedrooms > 0 && <div className="feat"><span className="feat-icon">🛏</span><div><div className="feat-val">{property.features.bedrooms}</div><div className="feat-lbl">Bedrooms</div></div></div>}
              {property.features.bathrooms > 0 && <div className="feat"><span className="feat-icon">🚿</span><div><div className="feat-val">{property.features.bathrooms}</div><div className="feat-lbl">Bathrooms</div></div></div>}
              <div className="feat"><span className="feat-icon">📐</span><div><div className="feat-val">{property.features.area.toLocaleString()}</div><div className="feat-lbl">{property.features.areaUnit}</div></div></div>
              {property.features.parking > 0 && <div className="feat"><span className="feat-icon">🚗</span><div><div className="feat-val">{property.features.parking}</div><div className="feat-lbl">Parking</div></div></div>}
              {property.features.yearBuilt && <div className="feat"><span className="feat-icon">📅</span><div><div className="feat-val">{property.features.yearBuilt}</div><div className="feat-lbl">Year Built</div></div></div>}
              <div className="feat"><span className="feat-icon">👁</span><div><div className="feat-val">{property.views}</div><div className="feat-lbl">Views</div></div></div>
            </div>

            {/* Description */}
            <div className="detail-section">
              <h2 className="detail-section-title">About This Property</h2>
              <p className="detail-description">{property.description}</p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="detail-section">
                <h2 className="detail-section-title">Amenities</h2>
                <div className="amenities-grid">
                  {property.amenities.map(a => (
                    <div key={a} className="amenity-item">✓ {a}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Property Info */}
            <div className="detail-section">
              <h2 className="detail-section-title">Property Details</h2>
              <div className="info-grid">
                {[
                  { label: 'Property Type', value: property.type },
                  { label: 'Listing Type', value: `For ${property.listingType}` },
                  { label: 'Status', value: property.status },
                  { label: 'Area', value: `${property.features.area} ${property.features.areaUnit}` },
                  { label: 'City', value: property.address.city },
                  { label: 'State', value: property.address.state },
                  { label: 'ZIP Code', value: property.address.zipCode || 'N/A' },
                  { label: 'Listed On', value: new Date(property.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                ].map(({ label, value }) => (
                  <div key={label} className="info-item">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — Agent + Inquiry */}
          <div className="detail-sidebar">
            {/* Agent Card */}
            <div className="agent-card">
              <div className="agent-header">
                <div className="agent-avatar">
                  {property.agent?.avatar
                    ? <img src={property.agent.avatar} alt={property.agent?.name} />
                    : <span>{property.agent?.name?.charAt(0) || 'A'}</span>}
                </div>
                <div>
                  <h3 className="agent-name">{property.agent?.name}</h3>
                  <span className="badge badge-gold">{property.agent?.role}</span>
                </div>
              </div>
              {property.agent?.bio && <p className="agent-bio">{property.agent.bio}</p>}
              {property.agent?.phone && (
                <a href={`tel:${property.agent.phone}`} className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }}>
                  📞 {property.agent.phone}
                </a>
              )}
              <a href={`mailto:${property.agent?.email}`} className="btn btn-outline" style={{ width: '100%', marginTop: 8 }}>
                ✉ Send Email
              </a>
            </div>

            {/* Inquiry Form */}
            <div className="inquiry-card">
              <h3 className="inquiry-title">Schedule a Visit</h3>
              <p className="inquiry-sub">Interested? Send an inquiry to the agent directly.</p>
              <form onSubmit={handleInquiry} className="inquiry-form">
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input className="form-input" value={inquiry.name} onChange={e => setInquiry({...inquiry, name: e.target.value})} placeholder="Full name" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" value={inquiry.email} onChange={e => setInquiry({...inquiry, email: e.target.value})} placeholder="Your email" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (optional)</label>
                  <input className="form-input" value={inquiry.phone} onChange={e => setInquiry({...inquiry, phone: e.target.value})} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea className="form-textarea" value={inquiry.message}
                    onChange={e => setInquiry({...inquiry, message: e.target.value})}
                    placeholder="I'm interested in this property and would like to schedule a visit..."
                    rows={4} required />
                </div>
                <button type="submit" className="btn btn-gold" style={{ width: '100%' }} disabled={sending}>
                  {sending ? 'Sending...' : '📩 Send Inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
