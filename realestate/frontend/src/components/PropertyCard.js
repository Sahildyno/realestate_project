import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { saveProperty } from '../utils/api';
import { toast } from 'react-toastify';
import './PropertyCard.css';

const formatPrice = (price, unit, type) => {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
};

export default function PropertyCard({ property, onSaveToggle }) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const saved = user?.savedProperties?.includes(property._id);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) { toast.info('Please login to save properties'); return; }
    setSaving(true);
    try {
      await saveProperty(property._id);
      if (onSaveToggle) onSaveToggle(property._id);
      toast.success(saved ? 'Removed from saved' : 'Property saved!');
    } catch { toast.error('Failed to save property'); }
    finally { setSaving(false); }
  };

  const img = property.images?.[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600';

  return (
    <Link to={`/properties/${property._id}`} className="property-card">
      <div className="property-img-wrap">
        <img src={img} alt={property.title} className="property-img" loading="lazy" />
        <div className="property-badges">
          <span className={`badge ${property.listingType === 'Sale' ? 'badge-gold' : property.listingType === 'Rent' ? 'badge-blue' : 'badge-green'}`}>
            For {property.listingType}
          </span>
          {property.featured && <span className="badge badge-gold">⭐ Featured</span>}
        </div>
        <button className={`save-btn ${saved ? 'saved' : ''} ${saving ? 'saving' : ''}`} onClick={handleSave} title={saved ? 'Unsave' : 'Save'}>
          {saving ? '...' : saved ? '♥' : '♡'}
        </button>
        <div className="property-type-tag">{property.type}</div>
      </div>

      <div className="property-body">
        <div className="property-price">
          {formatPrice(property.price)}
          {property.priceUnit !== 'total' && <span className="price-unit">/{property.priceUnit === 'per_month' ? 'mo' : 'yr'}</span>}
        </div>

        <h3 className="property-title">{property.title}</h3>

        <p className="property-location">
          <span>📍</span> {property.address.city}, {property.address.state}
        </p>

        <div className="property-features">
          {property.features.bedrooms > 0 && (
            <span className="feature-item"><span>🛏</span>{property.features.bedrooms} Beds</span>
          )}
          {property.features.bathrooms > 0 && (
            <span className="feature-item"><span>🚿</span>{property.features.bathrooms} Baths</span>
          )}
          <span className="feature-item"><span>📐</span>{property.features.area.toLocaleString()} {property.features.areaUnit}</span>
        </div>

        <div className="property-footer">
          <div className="agent-mini">
            <div className="agent-avatar-sm">
              {property.agent?.name?.charAt(0) || 'A'}
            </div>
            <span>{property.agent?.name || 'Agent'}</span>
          </div>
          <span className="views-count">👁 {property.views || 0}</span>
        </div>
      </div>
    </Link>
  );
}
