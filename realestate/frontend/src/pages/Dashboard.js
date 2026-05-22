import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyProperties, getAgentInquiries, updateProfile } from '../utils/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('overview');
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '' });
  const [saving, setSaving] = useState(false);

  const isAgent = user?.role === 'agent' || user?.role === 'admin';

  useEffect(() => {
    if (isAgent && (tab === 'properties' || tab === 'overview')) {
      setLoading(true);
      getMyProperties().then(r => setProperties(r.data.properties)).finally(() => setLoading(false));
    }
    if (isAgent && tab === 'inquiries') {
      setLoading(true);
      getAgentInquiries().then(r => setInquiries(r.data.inquiries)).finally(() => setLoading(false));
    }
  }, [tab, isAgent]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile(profile);
      setUser(res.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const fmt = (price) => {
    if (price >= 10000000) return `₹${(price/10000000).toFixed(1)}Cr`;
    if (price >= 100000) return `₹${(price/100000).toFixed(0)}L`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const TABS = isAgent
    ? ['overview', 'properties', 'inquiries', 'profile']
    : ['overview', 'profile'];

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header */}
        <div className="dash-header">
          <div className="dash-user-info">
            <div className="dash-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="dash-greeting">Hello, <span>{user?.name?.split(' ')[0]}</span></h1>
              <p className="dash-role-badge">
                <span className={`badge ${user?.role === 'admin' ? 'badge-red' : user?.role === 'agent' ? 'badge-gold' : 'badge-blue'}`}>
                  {user?.role}
                </span>
                <span className="dash-email">{user?.email}</span>
              </p>
            </div>
          </div>
          {isAgent && (
            <Link to="/add-property" className="btn btn-gold">+ List New Property</Link>
          )}
        </div>

        {/* Tabs */}
        <div className="dash-tabs">
          {TABS.map(t => (
            <button key={t} className={`dash-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="dash-content animate-in">
            <div className="stats-row">
              {(isAgent ? [
                { icon: '🏠', label: 'My Listings', val: properties.length || '—' },
                { icon: '✅', label: 'Active', val: properties.filter(p => p.status === 'Available').length },
                { icon: '📩', label: 'Inquiries', val: inquiries.length || '—' },
                { icon: '👁', label: 'Total Views', val: properties.reduce((acc, p) => acc + (p.views||0), 0) || 0 },
              ] : [
                { icon: '♥', label: 'Saved Properties', val: user?.savedProperties?.length || 0 },
                { icon: '🏅', label: 'Account Type', val: user?.role },
                { icon: '📅', label: 'Member Since', val: new Date(user?.createdAt).getFullYear() || '2024' },
              ]).map((s, i) => (
                <div key={i} className="stat-card">
                  <span className="stat-card-icon">{s.icon}</span>
                  <div className="stat-card-val">{s.val}</div>
                  <div className="stat-card-label">{s.label}</div>
                </div>
              ))}
            </div>

            {isAgent && properties.length > 0 && (
              <div className="recent-listings">
                <div className="section-header-row" style={{ marginBottom: 16 }}>
                  <h2 className="subsection-title">Recent Listings</h2>
                  <button className="btn btn-ghost btn-sm" onClick={() => setTab('properties')}>View All</button>
                </div>
                <div className="mini-list">
                  {properties.slice(0, 3).map(p => (
                    <div key={p._id} className="mini-prop">
                      <img src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=200'} alt="" className="mini-prop-img" />
                      <div className="mini-prop-info">
                        <p className="mini-prop-title">{p.title}</p>
                        <p className="mini-prop-city">{p.address.city} · {p.type}</p>
                      </div>
                      <div className="mini-prop-right">
                        <div className="mini-prop-price">{fmt(p.price)}</div>
                        <span className={`badge ${p.status === 'Available' ? 'badge-green' : 'badge-red'}`}>{p.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MY PROPERTIES */}
        {tab === 'properties' && isAgent && (
          <div className="dash-content animate-in">
            <div className="section-header-row">
              <h2 className="subsection-title">My Properties ({properties.length})</h2>
              <Link to="/add-property" className="btn btn-gold btn-sm">+ Add New</Link>
            </div>
            {loading ? <div className="flex-center" style={{height:200}}><div className="spinner"></div></div>
            : properties.length === 0 ? (
              <div className="no-results">
                <div className="no-results-icon">🏚</div>
                <h3>No properties yet</h3>
                <p>List your first property to get started.</p>
                <Link to="/add-property" className="btn btn-gold">+ List Property</Link>
              </div>
            ) : (
              <div className="prop-table-wrap">
                <table className="prop-table">
                  <thead>
                    <tr>
                      <th>Property</th><th>Type</th><th>Price</th><th>Status</th><th>Views</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map(p => (
                      <tr key={p._id}>
                        <td>
                          <div className="table-prop-cell">
                            <img src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=80'} alt="" className="table-prop-img" />
                            <div>
                              <p className="table-prop-name">{p.title}</p>
                              <p className="table-prop-loc">{p.address.city}</p>
                            </div>
                          </div>
                        </td>
                        <td><span className="text-secondary">{p.type}</span></td>
                        <td><span className="text-gold">{fmt(p.price)}</span></td>
                        <td><span className={`badge ${p.status === 'Available' ? 'badge-green' : p.status === 'Sold' ? 'badge-red' : 'badge-blue'}`}>{p.status}</span></td>
                        <td><span className="text-muted">{p.views}</span></td>
                        <td>
                          <div className="table-actions">
                            <Link to={`/properties/${p._id}`} className="btn btn-ghost btn-sm">View</Link>
                            <Link to={`/edit-property/${p._id}`} className="btn btn-outline btn-sm">Edit</Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* INQUIRIES */}
        {tab === 'inquiries' && isAgent && (
          <div className="dash-content animate-in">
            <h2 className="subsection-title" style={{ marginBottom: 24 }}>Inquiries ({inquiries.length})</h2>
            {loading ? <div className="flex-center" style={{height:200}}><div className="spinner"></div></div>
            : inquiries.length === 0 ? (
              <div className="no-results"><div className="no-results-icon">📭</div><h3>No inquiries yet</h3></div>
            ) : (
              <div className="inquiry-list">
                {inquiries.map(inq => (
                  <div key={inq._id} className={`inquiry-item ${inq.status}`}>
                    <div className="inquiry-meta">
                      <span className={`badge ${inq.status === 'new' ? 'badge-gold' : 'badge-blue'}`}>{inq.status}</span>
                      <span className="inq-date">{new Date(inq.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="inq-prop-title">{inq.property?.title}</p>
                    <div className="inq-sender">
                      <strong>{inq.name}</strong> · {inq.email} {inq.phone && `· ${inq.phone}`}
                    </div>
                    <p className="inq-message">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}
        {tab === 'profile' && (
          <div className="dash-content animate-in">
            <h2 className="subsection-title" style={{ marginBottom: 24 }}>Edit Profile</h2>
            <div className="profile-form-wrap">
              <form onSubmit={handleProfileSave} className="profile-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <textarea className="form-textarea" value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} placeholder="Tell clients about yourself..." rows={4} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (cannot change)</label>
                  <input className="form-input" value={user?.email} disabled style={{ opacity: 0.5 }} />
                </div>
                <button type="submit" className="btn btn-gold" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}