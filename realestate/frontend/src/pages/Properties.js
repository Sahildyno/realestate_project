import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProperties } from '../utils/api';
import PropertyCard from '../components/PropertyCard';
import './Properties.css';

const TYPES = ['House','Apartment','Villa','Condo','Townhouse','Land','Commercial','Office'];
const LISTING_TYPES = ['Sale','Rent','Lease'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'popular', label: 'Most Popular' },
];

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    listingType: searchParams.get('listingType') || '',
    city: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    sort: 'newest',
    page: 1,
  });

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== ''));
      const res = await getProperties(params);
      setProperties(res.data.properties);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const updateFilter = (key, val) => {
    setFilters(prev => ({ ...prev, [key]: val, page: key !== 'page' ? 1 : val }));
  };

  const clearFilters = () => {
    setFilters({ search: '', type: '', listingType: '', city: '', minPrice: '', maxPrice: '', bedrooms: '', sort: 'newest', page: 1 });
    setSearchParams({});
  };

  const activeFilterCount = [filters.type, filters.listingType, filters.city, filters.minPrice, filters.maxPrice, filters.bedrooms].filter(Boolean).length;

  return (
    <div className="properties-page">
      {/* Page Header */}
      <div className="container">
        <div className="prop-header">
          <div>
            <span className="gold-line"></span>
            <h1 className="section-title">All <em style={{ fontStyle: 'italic', color: 'var(--gold)' }}>Properties</em></h1>
            <p className="section-subtitle">
              {total > 0 ? `${total} properties found` : 'Searching...'}
              {filters.search && ` for "${filters.search}"`}
            </p>
          </div>
          <div className="prop-header-actions">
            <select className="form-select sort-select" value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button className={`btn btn-ghost filter-toggle ${activeFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={() => setFiltersOpen(!filtersOpen)}>
              ⚙ Filters {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="search-row">
          <div className="search-input-wrap full-search">
            <span className="search-icon">🔍</span>
            <input className="search-input form-input" placeholder="Search by city, locality, or property type..."
              value={filters.search} onChange={e => updateFilter('search', e.target.value)} />
            {filters.search && (
              <button className="clear-search" onClick={() => updateFilter('search', '')}>✕</button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {filtersOpen && (
          <div className="filter-panel">
            <div className="filter-grid">
              <div className="form-group">
                <label className="form-label">Listing Type</label>
                <div className="filter-pills">
                  <button className={`pill ${!filters.listingType ? 'active' : ''}`} onClick={() => updateFilter('listingType', '')}>All</button>
                  {LISTING_TYPES.map(t => (
                    <button key={t} className={`pill ${filters.listingType === t ? 'active' : ''}`}
                      onClick={() => updateFilter('listingType', t)}>{t}</button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Property Type</label>
                <select className="form-select" value={filters.type} onChange={e => updateFilter('type', e.target.value)}>
                  <option value="">All Types</option>
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" placeholder="e.g. Mumbai, Pune..." value={filters.city}
                  onChange={e => updateFilter('city', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Price (₹)</label>
                <input type="number" className="form-input" placeholder="0" value={filters.minPrice}
                  onChange={e => updateFilter('minPrice', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Max Price (₹)</label>
                <input type="number" className="form-input" placeholder="No limit" value={filters.maxPrice}
                  onChange={e => updateFilter('maxPrice', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Bedrooms</label>
                <select className="form-select" value={filters.bedrooms} onChange={e => updateFilter('bedrooms', e.target.value)}>
                  <option value="">Any</option>
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}+</option>)}
                </select>
              </div>
            </div>
            {activeFilterCount > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ marginTop: 16 }}>
                ✕ Clear All Filters
              </button>
            )}
          </div>
        )}

        {/* Results */}
        <div className="prop-results">
          {loading ? (
            <div className="flex-center" style={{ height: 320 }}>
              <div className="spinner"></div>
            </div>
          ) : properties.length > 0 ? (
            <>
              <div className="properties-grid">
                {properties.map(p => <PropertyCard key={p._id} property={p} />)}
              </div>
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button className="btn btn-ghost btn-sm" disabled={filters.page <= 1}
                    onClick={() => updateFilter('page', filters.page - 1)}>← Prev</button>
                  <div className="page-nums">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button key={p} className={`page-num ${filters.page === p ? 'active' : ''}`}
                        onClick={() => updateFilter('page', p)}>{p}</button>
                    ))}
                  </div>
                  <button className="btn btn-ghost btn-sm" disabled={filters.page >= totalPages}
                    onClick={() => updateFilter('page', filters.page + 1)}>Next →</button>
                </div>
              )}
            </>
          ) : (
            <div className="no-results">
              <div className="no-results-icon">🏚</div>
              <h3>No Properties Found</h3>
              <p>Try adjusting your search filters</p>
              <button className="btn btn-outline" onClick={clearFilters}>Clear Filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
