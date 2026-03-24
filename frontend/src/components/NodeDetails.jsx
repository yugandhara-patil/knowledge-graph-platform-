// frontend/src/components/NodeDetails.jsx
import React from 'react';

const NodeDetails = ({ company, onAddToFavorites }) => {
  if (!company) {
    return (
      <div style={{
        background: '#f8fafc',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid #e2e8f0'
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b', marginBottom: '12px' }}>
          📌 Company Details
        </h3>
        <p style={{ color: '#64748b' }}>
          Click on any company from search results or graph to see detailed information
        </p>
      </div>
    );
  }

  // Format funding amount
  const formatFunding = (amount) => {
    if (!amount || amount === '0' || amount === 'N/A') return 'Not Available';
    const cleanAmount = String(amount).replace(/\s/g, '').replace(/,/g, '');
    const num = parseFloat(cleanAmount);
    if (isNaN(num)) return amount;
    if (num >= 1000000000) return `$${(num / 1000000000).toFixed(2)} Billion`;
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)} Million`;
    if (num >= 1000) return `$${(num / 1000).toFixed(2)} Thousand`;
    return `$${num.toLocaleString()}`;
  };

  const formatDate = (year) => {
    if (!year || year === 'N/A' || year === 'nan') return 'Not Available';
    return year;
  };

  const getStatusColor = (status) => {
    if (!status) return '#64748b';
    const s = status.toLowerCase();
    if (s === 'operating') return '#10b981';
    if (s === 'acquired') return '#f59e0b';
    if (s === 'closed') return '#ef4444';
    return '#64748b';
  };

  const statusColor = getStatusColor(company.status);

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '32px' }}>🏢</span>
          <div>
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>
              {company.name}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span style={{ 
                display: 'inline-block',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: statusColor
              }}></span>
              <span style={{ fontSize: '14px', color: statusColor, fontWeight: '500' }}>
                {company.status?.toUpperCase() || 'Unknown'}
              </span>
            </div>
          </div>
        </div>
        
        {/* STAR BUTTON */}
        <button
          onClick={() => onAddToFavorites && onAddToFavorites(company)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '28px',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%',
            transition: 'background 0.2s',
            color: '#f59e0b'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
        >
          ☆
        </button>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Market / Industry</p>
          <p style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
            {company.market !== 'N/A' ? company.market : 'Not Specified'}
          </p>
        </div>
        
        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Location</p>
          <p style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
            {company.city !== 'N/A' ? `${company.city}, ${company.state}` : 'Not Specified'}
            {company.country !== 'N/A' && company.country !== 'Unknown' && `, ${company.country}`}
          </p>
        </div>
        
        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Total Funding</p>
          <p style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
            {formatFunding(company.funding_total_usd)}
          </p>
        </div>
        
        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Founded</p>
          <p style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
            {formatDate(company.founded_year)}
          </p>
        </div>
        
        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Funding Rounds</p>
          <p style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
            {company.funding_rounds !== 'N/A' && company.funding_rounds !== '0' 
              ? company.funding_rounds 
              : 'Not Available'}
          </p>
        </div>
        
        {company.category_list && company.category_list !== 'N/A' && (
          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', gridColumn: 'span 2' }}>
            <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Categories</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {company.category_list.split('|').slice(0, 5).map((cat, idx) => (
                <span key={idx} style={{
                  background: '#e2e8f0',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  color: '#334155'
                }}>
                  {cat.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NodeDetails;