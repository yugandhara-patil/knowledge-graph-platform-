// frontend/src/components/CompanyCompare.jsx
import React, { useState } from 'react';
import { searchCompanies } from '../services/api';

const CompanyCompare = () => {
  const [companies, setCompanies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    
    setLoading(true);
    try {
      const results = await searchCompanies(query);
      // Filter out companies already added
      const filtered = results.results.filter(
        r => !companies.some(c => c.name === r.name)
      );
      setSearchResults(filtered.slice(0, 5));
      setShowDropdown(true);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addCompany = (company) => {
    if (companies.length >= 5) {
      alert('You can compare up to 5 companies at a time');
      return;
    }
    setCompanies([...companies, company]);
    setSearchQuery('');
    setSearchResults([]);
    setShowDropdown(false);
  };

  const removeCompany = (index) => {
    setCompanies(companies.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setCompanies([]);
  };

  const formatFunding = (amount) => {
    if (!amount || amount === '0' || amount === 'N/A') return 'N/A';
    const num = parseFloat(String(amount).replace(/,/g, '').replace(/\s/g, ''));
    if (isNaN(num)) return amount;
    if (num >= 1000000000) return `$${(num / 1000000000).toFixed(1)}B`;
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(0)}K`;
    return `$${num}`;
  };

  return (
    <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b' }}>
          🔍 Compare Companies
        </h3>
        {companies.length > 0 && (
          <button
            onClick={clearAll}
            style={{
              padding: '6px 12px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Clear All
          </button>
        )}
      </div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search for companies to compare (e.g., waywire, tesla)"
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none'
          }}
        />
        {loading && (
          <div style={{ position: 'absolute', right: '12px', top: '12px' }}>
            <span>🔍</span>
          </div>
        )}
        
        {/* Dropdown Results */}
        {showDropdown && searchResults.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            marginTop: '4px',
            maxHeight: '300px',
            overflowY: 'auto',
            zIndex: 10,
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            {searchResults.map((company, idx) => (
              <div
                key={idx}
                onClick={() => addCompany(company)}
                style={{
                  padding: '10px 12px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #e2e8f0',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
              >
                <div style={{ fontWeight: 'bold' }}>{company.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {company.market} • {company.city}, {company.state}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Companies */}
      {companies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '8px' }}>
          <p style={{ color: '#64748b' }}>No companies selected</p>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>Search and click on companies to add them for comparison</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '12px', textAlign: 'left', width: '120px' }}>Attribute</th>
                {companies.map((company, idx) => (
                  <th key={idx} style={{ padding: '12px', textAlign: 'left', minWidth: '180px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{company.name}</span>
                      <button
                        onClick={() => removeCompany(idx)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: '16px'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Industry */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Industry</td>
                {companies.map((company, idx) => (
                  <td key={idx} style={{ padding: '12px' }}>{company.market || 'N/A'}</td>
                ))}
              </tr>
              
              {/* Location */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Location</td>
                {companies.map((company, idx) => (
                  <td key={idx} style={{ padding: '12px' }}>
                    {company.city && company.city !== 'N/A' ? `${company.city}, ` : ''}
                    {company.state && company.state !== 'N/A' ? `${company.state}, ` : ''}
                    {company.country && company.country !== 'N/A' ? company.country : 'Unknown'}
                  </td>
                ))}
              </tr>
              
              {/* Status */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Status</td>
                {companies.map((company, idx) => {
                  const statusColor = company.status === 'operating' ? '#10b981' : 
                                      company.status === 'acquired' ? '#f59e0b' : '#ef4444';
                  return (
                    <td key={idx} style={{ padding: '12px' }}>
                      <span style={{ color: statusColor, fontWeight: '500' }}>
                        {company.status?.toUpperCase() || 'N/A'}
                      </span>
                    </td>
                  );
                })}
              </tr>
              
              {/* Founded Year */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Founded</td>
                {companies.map((company, idx) => (
                  <td key={idx} style={{ padding: '12px' }}>{company.founded_year || 'N/A'}</td>
                ))}
              </tr>
              
              {/* Total Funding */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Total Funding</td>
                {companies.map((company, idx) => (
                  <td key={idx} style={{ padding: '12px' }}>{formatFunding(company.funding_total_usd)}</td>
                ))}
              </tr>
              
              {/* Funding Rounds */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Funding Rounds</td>
                {companies.map((company, idx) => (
                  <td key={idx} style={{ padding: '12px' }}>{company.funding_rounds || '0'}</td>
                ))}
              </tr>
              
              {/* Categories */}
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: '#475569' }}>Categories</td>
                {companies.map((company, idx) => (
                  <td key={idx} style={{ padding: '12px', fontSize: '12px' }}>
                    {company.category_list !== 'N/A' ? 
                      company.category_list.split('|').slice(0, 3).join(', ') : 
                      'N/A'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Tips */}
      {companies.length > 0 && (
        <div style={{ marginTop: '16px', padding: '12px', background: '#eff6ff', borderRadius: '8px' }}>
          <p style={{ fontSize: '12px', color: '#1e40af' }}>
            💡 Tip: Click on a company name to remove it from comparison. Add up to 5 companies to compare side by side.
          </p>
        </div>
      )}
    </div>
  );
};

export default CompanyCompare;