import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createProperty, updateProperty, getProperty } from '../utils/api';
import { toast } from 'react-toastify';
import './AddProperty.css';

const AMENITY_OPTIONS = ['Swimming Pool','Gym','Garden','Security','Elevator','Balcony','Air Conditioning','Heating','Internet','Cable TV','Laundry','Pet Friendly','Fireplace','Solar Panels','Smart Home','Terrace','Basement','Storage','Concierge','Rooftop'];

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
];

const defaultForm = {
  title: '', description: '', type: 'Apartment', listingType: 'Sale',
  price: '', priceUnit: 'total',
  address: { street: '', city: '', state: '', zipCode: '', country: 'India' },
  features: { bedrooms: '', bathrooms: '', area: '', areaUnit: 'sqft', parking: '', yearBuilt: '' },
  amenities: [], status: 'Available', featured: false,
  images: []
};

export default function AddProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [imgUrl, setImgUrl] = useState('');
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (isEdit) {
      getProperty(id).then(res => {
        const p = res.data.property;
        setForm({
          title: p.title, description: p.description, type: p.type,
          listingType: p.listingType, price: p.price, priceUnit: p.priceUnit || 'total',
          address: p.address, features: p.features, amenities: p.amenities || [],
          status: p.status, featured: p.featured, images: p.images || []
        });
      });
    }
  }, [id, isEdit]);

  const setAddr = (key, val) => setForm(f => ({ ...f, address: { ...f.address, [key]: val } }));
  const setFeat = (key, val) => setForm(f => ({ ...f, features: { ...f.features, [key]: val } }));

  const toggleAmenity = (a) => {
    setForm(f => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a]
    }));
  };

  const addImage = () => {
    if (!imgUrl.trim()) return;
    setForm(f => ({ ...f, images: [...f.images, { url: imgUrl.trim() }] }));
    setImgUrl('');
  };

  const removeImage = (i) => setForm(f => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, price: Number(form.price),
        features: { ...form.features, bedrooms: Number(form.features.bedrooms), bathrooms: Number(form.features.bathrooms), area: Number(form.features.area), parking: Number(form.features.parking) }
      };
      if (isEdit) await updateProperty(id, payload);
      else await createProperty(payload);
      toast.success(isEdit ? 'Property updated!' : 'Property listed successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save property');
    } finally { setLoading(false); }
  };

  return (
    <div className="addprop-page">
      <div className="container">
        <div className="addprop-header">
          <span className="gold-line"></span>
          <h1 className="section-title">{isEdit ? 'Edit Property' : 'List New Property'}</h1>
          <p className="section-subtitle">Fill in the details to {isEdit ? 'update your' : 'list your'} property.</p>
        </div>

        {/* Step Tabs */}
        <div className="step-tabs">
          {[{ n: 1, label: 'Basic Info' }, { n: 2, label: 'Location' }, { n: 3, label: 'Features' }, { n: 4, label: 'Images & Publish' }].map(s => (
            <button key={s.n} className={`step-tab ${step === s.n ? 'active' : ''} ${step > s.n ? 'done' : ''}`}
              onClick={() => setStep(s.n)}>
              <span className="step-num">{step > s.n ? '✓' : s.n}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="addprop-form">
          {/* STEP 1: Basic Info */}
          {step === 1 && (
            <div className="form-step animate-in">
              <div className="form-section">
                <h2 className="form-section-title">Basic Information</h2>
                <div className="form-grid-1">
                  <div className="form-group">
                    <label className="form-label">Property Title *</label>
                    <input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Luxury 3BHK Apartment in Koregaon Park" required />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Property Type *</label>
                    <select className="form-select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                      {['House','Apartment','Villa','Condo','Townhouse','Land','Commercial','Office'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Listing Type *</label>
                    <select className="form-select" value={form.listingType} onChange={e => setForm({...form, listingType: e.target.value})}>
                      {['Sale','Rent','Lease'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input type="number" className="form-input" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="5000000" required min="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price Unit</label>
                    <select className="form-select" value={form.priceUnit} onChange={e => setForm({...form, priceUnit: e.target.value})}>
                      <option value="total">Total Price</option>
                      <option value="per_month">Per Month</option>
                      <option value="per_year">Per Year</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                      {['Available','Sold','Rented','Pending','Off Market'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group checkbox-group">
                    <label className="form-label">Featured Listing</label>
                    <label className="toggle">
                      <input type="checkbox" checked={form.featured} onChange={e => setForm({...form, featured: e.target.checked})} />
                      <span className="toggle-slider"></span>
                      <span className="toggle-label">{form.featured ? 'Yes' : 'No'}</span>
                    </label>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={5} placeholder="Describe the property in detail..." required />
                  <span className="char-count">{form.description.length}/2000</span>
                </div>
              </div>
              <div className="step-actions"><button type="button" className="btn btn-gold" onClick={() => setStep(2)}>Next: Location →</button></div>
            </div>
          )}

          {/* STEP 2: Location */}
          {step === 2 && (
            <div className="form-step animate-in">
              <div className="form-section">
                <h2 className="form-section-title">Location Details</h2>
                <div className="form-grid-1">
                  <div className="form-group">
                    <label className="form-label">Street Address *</label>
                    <input className="form-input" value={form.address.street} onChange={e => setAddr('street', e.target.value)} placeholder="Plot 12, MG Road" required />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input className="form-input" value={form.address.city} onChange={e => setAddr('city', e.target.value)} placeholder="Mumbai" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State *</label>
                    <input className="form-input" value={form.address.state} onChange={e => setAddr('state', e.target.value)} placeholder="Maharashtra" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ZIP / PIN Code</label>
                    <input className="form-input" value={form.address.zipCode} onChange={e => setAddr('zipCode', e.target.value)} placeholder="400001" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-input" value={form.address.country} onChange={e => setAddr('country', e.target.value)} placeholder="India" />
                  </div>
                </div>
              </div>
              <div className="step-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                <button type="button" className="btn btn-gold" onClick={() => setStep(3)}>Next: Features →</button>
              </div>
            </div>
          )}

          {/* STEP 3: Features */}
          {step === 3 && (
            <div className="form-step animate-in">
              <div className="form-section">
                <h2 className="form-section-title">Property Features</h2>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Bedrooms</label>
                    <input type="number" className="form-input" value={form.features.bedrooms} onChange={e => setFeat('bedrooms', e.target.value)} min="0" placeholder="3" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bathrooms</label>
                    <input type="number" className="form-input" value={form.features.bathrooms} onChange={e => setFeat('bathrooms', e.target.value)} min="0" placeholder="2" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Parking Spots</label>
                    <input type="number" className="form-input" value={form.features.parking} onChange={e => setFeat('parking', e.target.value)} min="0" placeholder="2" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Area *</label>
                    <input type="number" className="form-input" value={form.features.area} onChange={e => setFeat('area', e.target.value)} required min="1" placeholder="2200" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Area Unit</label>
                    <select className="form-select" value={form.features.areaUnit} onChange={e => setFeat('areaUnit', e.target.value)}>
                      <option value="sqft">sqft</option>
                      <option value="sqm">sqm</option>
                      <option value="acres">acres</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year Built</label>
                    <input type="number" className="form-input" value={form.features.yearBuilt} onChange={e => setFeat('yearBuilt', e.target.value)} min="1900" max="2025" placeholder="2020" />
                  </div>
                </div>
              </div>
              <div className="form-section">
                <h2 className="form-section-title">Amenities</h2>
                <div className="amenities-selector">
                  {AMENITY_OPTIONS.map(a => (
                    <button key={a} type="button" className={`amenity-toggle ${form.amenities.includes(a) ? 'active' : ''}`}
                      onClick={() => toggleAmenity(a)}>
                      {form.amenities.includes(a) ? '✓ ' : ''}{a}
                    </button>
                  ))}
                </div>
              </div>
              <div className="step-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
                <button type="button" className="btn btn-gold" onClick={() => setStep(4)}>Next: Images →</button>
              </div>
            </div>
          )}

          {/* STEP 4: Images & Publish */}
          {step === 4 && (
            <div className="form-step animate-in">
              <div className="form-section">
                <h2 className="form-section-title">Property Images</h2>
                <div className="img-input-row">
                  <input className="form-input" value={imgUrl} onChange={e => setImgUrl(e.target.value)}
                    placeholder="Paste image URL (Unsplash, Imgur, etc.)" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())} />
                  <button type="button" className="btn btn-outline" onClick={addImage}>Add Image</button>
                </div>
                <p className="form-hint">💡 Use Unsplash: https://images.unsplash.com/photo-xxx?w=800</p>

                {/* Sample images */}
                <div className="sample-images">
                  <p className="form-label" style={{marginBottom:10}}>Or use a sample:</p>
                  <div className="sample-grid">
                    {SAMPLE_IMAGES.map((url, i) => (
                      <button key={i} type="button" className="sample-img-btn" onClick={() => setForm(f => ({...f, images: [...f.images, {url}]}))}>
                        <img src={url} alt="" />
                        <span>+ Add</span>
                      </button>
                    ))}
                  </div>
                </div>

                {form.images.length > 0 && (
                  <div className="img-preview-grid">
                    {form.images.map((img, i) => (
                      <div key={i} className="img-preview">
                        <img src={img.url} alt={`img ${i+1}`} />
                        <button type="button" className="img-remove" onClick={() => removeImage(i)}>✕</button>
                        {i === 0 && <span className="img-main-badge">Main</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="step-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(3)}>← Back</button>
                <button type="submit" className="btn btn-gold btn-lg" disabled={loading}>
                  {loading ? 'Saving...' : (isEdit ? '✓ Update Property' : '🚀 Publish Listing')}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
