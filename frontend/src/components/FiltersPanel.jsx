// frontend/src/components/FiltersPanel.jsx
import React, { useState, useEffect } from 'react';

const FiltersPanel = ({ filters, onApply, onReset, availableIndustries, availableLocations }) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [showFundingRange, setShowFundingRange] = useState(false);
  const [showYearRange, setShowYearRange] = useState(false);
  
  // State for loading locations from backend (only used when no search results)
  const [locations, setLocations] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

  // Load locations from backend only once (for initial state)
  useEffect(() => {
    const loadLocations = async () => {
      try {
        const response = await fetch('http://localhost:5000/search?q=&limit=500');
        const data = await response.json();
        if (data.results) {
          const uniqueCities = [...new Set(data.results
            .map(c => c.city)
            .filter(city => city && city !== 'N/A' && city !== 'Unknown')
          )];
          setLocations(uniqueCities.slice(0, 50));
        }
      } catch (error) {
        console.error('Error loading locations:', error);
      } finally {
        setLoadingLocations(false);
      }
    };
    loadLocations();
  }, []);

  // Use passed props for industries (from search results) if available
  // Otherwise use empty array (don't show all industries)
  const industryList = availableIndustries?.length > 0 ? availableIndustries : [];
  const locationList = availableLocations?.length > 0 ? availableLocations : locations;

  const handleFilterChange = (key, value) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onApply(localFilters);
  };

  const handleReset = () => {
    const defaultFilters = {
      industry: 'all',
      location: 'all',
      status: 'all',
      minFunding: 0,
      maxFunding: 100000000,
      minYear: 1980,
      maxYear: 2024
    };
    setLocalFilters(defaultFilters);
    onReset();
  };

  const formatCurrency = (value) => {
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(0)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(0)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value}`;
  };

  // Count active filters
  const activeFilterCount = [
    localFilters.industry !== 'all',
    localFilters.location !== 'all',
    localFilters.status !== 'all',
    localFilters.minFunding > 0,
    localFilters.maxFunding < 100000000,
    localFilters.minYear > 1980,
    localFilters.maxYear < 2024
  ].filter(Boolean).length;

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      height: 'fit-content'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b' }}>
          🔍 Filters
        </h3>
        {activeFilterCount > 0 && (
          <span style={{
            background: '#3b82f6',
            color: 'white',
            fontSize: '12px',
            padding: '2px 8px',
            borderRadius: '20px'
          }}>
            {activeFilterCount} active
          </span>
        )}
      </div>

      {/* Industry Filter - Now shows ONLY industries from search results */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '6px', display: 'block' }}>
          🏭 Industry
        </label>
        <select
          value={localFilters.industry}
          onChange={(e) => handleFilterChange('industry', e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '13px',
            background: 'white'
          }}
        >
          <option value="all">All Industries</option>
          {industryList.map(industry => (
            <option key={industry} value={industry}>{industry}</option>
          ))}
        </select>
        {industryList.length === 0 && (
          <p style={{ fontSize: '11px', color: '#f59e0b', marginTop: '4px' }}>
            💡 Tip: Search for companies first to see industries!
          </p>
        )}
      </div>

      {/* Location Filter */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '6px', display: 'block' }}>
          📍 Location
        </label>
        <select
          value={localFilters.location}
          onChange={(e) => handleFilterChange('location', e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '13px',
            background: 'white'
          }}
        >
          <option value="all">All Locations</option>
          {locationList.slice(0, 30).map(location => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
        {locationList.length === 0 && (
          <p style={{ fontSize: '11px', color: '#f59e0b', marginTop: '4px' }}>
            💡 Tip: Search for companies first to see locations!
          </p>
        )}
      </div>

      {/* Status Filter */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', marginBottom: '6px', display: 'block' }}>
          📊 Status
        </label>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {['all', 'operating', 'acquired', 'closed'].map(status => (
            <label key={status} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="radio"
                name="status"
                value={status}
                checked={localFilters.status === status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                style={{ cursor: 'pointer' }}
              />
              <span style={{ fontSize: '13px', color: '#475569' }}>
                {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Funding Range */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setShowFundingRange(!showFundingRange)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            color: '#475569'
          }}
        >
          💰 Funding Range
          <span>{showFundingRange ? '▼' : '▶'}</span>
        </button>
        
        {showFundingRange && (
          <div style={{ marginTop: '12px', padding: '0 8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>{formatCurrency(localFilters.minFunding)}</span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>{formatCurrency(localFilters.maxFunding)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100000000"
              step="1000000"
              value={localFilters.minFunding}
              onChange={(e) => handleFilterChange('minFunding', parseInt(e.target.value))}
              style={{ width: '100%', marginBottom: '8px' }}
            />
            <input
              type="range"
              min="0"
              max="100000000"
              step="1000000"
              value={localFilters.maxFunding}
              onChange={(e) => handleFilterChange('maxFunding', parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        )}
      </div>

      {/* Year Range */}
      <div style={{ marginBottom: '24px' }}>
        <button
          onClick={() => setShowYearRange(!showYearRange)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            color: '#475569'
          }}
        >
          📅 Founded Year
          <span>{showYearRange ? '▼' : '▶'}</span>
        </button>
        
        {showYearRange && (
          <div style={{ marginTop: '12px', padding: '0 8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>{localFilters.minYear}</span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>{localFilters.maxYear}</span>
            </div>
            <input
              type="range"
              min="1980"
              max="2024"
              value={localFilters.minYear}
              onChange={(e) => handleFilterChange('minYear', parseInt(e.target.value))}
              style={{ width: '100%', marginBottom: '8px' }}
            />
            <input
              type="range"
              min="1980"
              max="2024"
              value={localFilters.maxYear}
              onChange={(e) => handleFilterChange('maxYear', parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={handleApply}
          style={{
            flex: 1,
            padding: '10px',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '13px'
          }}
        >
          Apply Filters
        </button>
        <button
          onClick={handleReset}
          style={{
            padding: '10px 16px',
            background: '#f1f5f9',
            color: '#475569',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '13px'
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default FiltersPanel;