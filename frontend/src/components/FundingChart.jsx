// frontend/src/components/FundingChart.jsx
import React, { useState, useEffect } from 'react';

const FundingChart = ({ searchResults }) => {
  const [fundingData, setFundingData] = useState(null);
  const [viewMode, setViewMode] = useState('pie'); // 'pie' or 'bar'

  useEffect(() => {
    if (searchResults && searchResults.results) {
      calculateFundingDistribution(searchResults.results);
    }
  }, [searchResults]);

  const calculateFundingDistribution = (companies) => {
    // Define funding brackets with colors
    const brackets = [
      { label: '$0 - $100K', min: 0, max: 100000, count: 0, color: '#10b981', lightColor: '#d1fae5' },
      { label: '$100K - $500K', min: 100000, max: 500000, count: 0, color: '#34d399', lightColor: '#a7f3d0' },
      { label: '$500K - $1M', min: 500000, max: 1000000, count: 0, color: '#60a5fa', lightColor: '#dbeafe' },
      { label: '$1M - $5M', min: 1000000, max: 5000000, count: 0, color: '#3b82f6', lightColor: '#bfdbfe' },
      { label: '$5M - $10M', min: 5000000, max: 10000000, count: 0, color: '#8b5cf6', lightColor: '#ede9fe' },
      { label: '$10M - $50M', min: 10000000, max: 50000000, count: 0, color: '#a855f7', lightColor: '#f3e8ff' },
      { label: '$50M - $100M', min: 50000000, max: 100000000, count: 0, color: '#ec489a', lightColor: '#fce7f3' },
      { label: '$100M+', min: 100000000, max: Infinity, count: 0, color: '#ef4444', lightColor: '#fee2e2' },
      { label: 'Unknown', min: -1, max: -1, count: 0, color: '#94a3b8', lightColor: '#f1f5f9' }
    ];

    // Categorize each company
    companies.forEach(company => {
      let funding = company.funding_total_usd;
      
      if (funding && funding !== 'N/A' && funding !== '0' && funding !== '') {
        let cleanFunding = String(funding).replace(/[$,]/g, '').replace(/\s/g, '');
        let amount = parseFloat(cleanFunding);
        
        if (!isNaN(amount) && amount > 0) {
          let bracket = brackets.find(b => b.min !== -1 && amount >= b.min && amount < b.max);
          if (bracket) {
            bracket.count++;
          } else {
            brackets.find(b => b.label === 'Unknown').count++;
          }
        } else {
          brackets.find(b => b.label === 'Unknown').count++;
        }
      } else {
        brackets.find(b => b.label === 'Unknown').count++;
      }
    });

    // Filter out zero-count brackets for chart
    const activeBrackets = brackets.filter(b => b.count > 0);
    const totalCompanies = companies.length;

    const bracketsWithData = activeBrackets.map(b => ({
      ...b,
      percentage: totalCompanies > 0 ? ((b.count / totalCompanies) * 100).toFixed(1) : 0,
      displayCount: b.count.toLocaleString()
    }));

    setFundingData({
      brackets: bracketsWithData,
      totalCompanies,
      averageFunding: calculateAverageFunding(companies),
      maxFunding: findMaxFunding(companies)
    });
  };

  const calculateAverageFunding = (companies) => {
    let total = 0;
    let count = 0;
    
    companies.forEach(company => {
      let funding = company.funding_total_usd;
      if (funding && funding !== 'N/A' && funding !== '0' && funding !== '') {
        let cleanFunding = String(funding).replace(/[$,]/g, '').replace(/\s/g, '');
        let amount = parseFloat(cleanFunding);
        if (!isNaN(amount) && amount > 0) {
          total += amount;
          count++;
        }
      }
    });
    
    return count > 0 ? total / count : 0;
  };

  const findMaxFunding = (companies) => {
    let max = 0;
    companies.forEach(company => {
      let funding = company.funding_total_usd;
      if (funding && funding !== 'N/A' && funding !== '0' && funding !== '') {
        let cleanFunding = String(funding).replace(/[$,]/g, '').replace(/\s/g, '');
        let amount = parseFloat(cleanFunding);
        if (!isNaN(amount) && amount > max) {
          max = amount;
        }
      }
    });
    return max;
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000000) return `$${(amount / 1000000000).toFixed(1)}B`;
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount.toFixed(0)}`;
  };

  // Pie Chart Component
  const PieChart = ({ data }) => {
    const size = 200;
    const center = size / 2;
    const radius = 80;
    
    let startAngle = 0;
    const slices = [];
    
    data.forEach((item, index) => {
      const angle = (item.percentage / 100) * 360;
      const endAngle = startAngle + angle;
      
      const startRad = (startAngle - 90) * Math.PI / 180;
      const endRad = (endAngle - 90) * Math.PI / 180;
      
      const x1 = center + radius * Math.cos(startRad);
      const y1 = center + radius * Math.sin(startRad);
      const x2 = center + radius * Math.cos(endRad);
      const y2 = center + radius * Math.sin(endRad);
      
      const largeArc = angle > 180 ? 1 : 0;
      
      const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      
      slices.push(
        <path key={index} d={pathData} fill={item.color} stroke="white" strokeWidth="2" />
      );
      
      startAngle = endAngle;
    });
    
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices}
        <circle cx={center} cy={center} r="45" fill="white" />
        <text x={center} y={center} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="bold" fill="#1e293b">
          {data.length}
        </text>
        <text x={center} y={center + 18} textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="#64748b">
          Brackets
        </text>
      </svg>
    );
  };

  // Bar Chart Component
  const BarChart = ({ data }) => {
    const maxCount = Math.max(...data.map(d => d.count));
    
    return (
      <div>
        {data.map((item, idx) => (
          <div key={idx} style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '13px', fontWeight: '500', color: '#475569' }}>
                {item.label}
              </span>
              <span style={{ fontSize: '13px', color: '#1e293b' }}>
                {item.displayCount} ({item.percentage}%)
              </span>
            </div>
            <div style={{ 
              background: '#e2e8f0', 
              borderRadius: '8px', 
              height: '40px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div
                style={{
                  width: `${(item.count / maxCount) * 100}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${item.color}, ${item.lightColor})`,
                  borderRadius: '8px',
                  transition: 'width 0.5s ease',
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: '12px'
                }}
              >
                {item.percentage > 10 && (
                  <span style={{ fontSize: '12px', color: 'white', fontWeight: '500' }}>
                    {item.percentage}%
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (!fundingData || fundingData.brackets.length === 0) {
    return (
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        padding: '40px', 
        textAlign: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <p style={{ color: '#64748b' }}>No funding data available for these companies</p>
        <p style={{ fontSize: '12px', marginTop: '8px' }}>Try searching for different companies</p>
      </div>
    );
  }

  return (
    <div style={{ 
      background: 'white', 
      borderRadius: '16px', 
      padding: '24px', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b' }}>
            💰 Funding Distribution
          </h3>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            Based on {fundingData.totalCompanies.toLocaleString()} companies
          </p>
        </div>
        
        {/* View Toggle Buttons */}
        <div style={{ display: 'flex', gap: '8px', background: '#f1f5f9', padding: '4px', borderRadius: '12px' }}>
          <button
            onClick={() => setViewMode('pie')}
            style={{
              padding: '6px 16px',
              background: viewMode === 'pie' ? '#3b82f6' : 'transparent',
              color: viewMode === 'pie' ? 'white' : '#475569',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            🥧 Pie Chart
          </button>
          <button
            onClick={() => setViewMode('bar')}
            style={{
              padding: '6px 16px',
              background: viewMode === 'bar' ? '#3b82f6' : 'transparent',
              color: viewMode === 'bar' ? 'white' : '#475569',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            📊 Bar Chart
          </button>
        </div>
      </div>

      {/* Summary Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '16px', 
        marginBottom: '32px'
      }}>
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Total Companies</p>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b' }}>
            {fundingData.totalCompanies.toLocaleString()}
          </p>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Average Funding</p>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b' }}>
            {formatCurrency(fundingData.averageFunding)}
          </p>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Highest Funding</p>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b' }}>
            {formatCurrency(fundingData.maxFunding)}
          </p>
        </div>
      </div>

      {/* Chart Display */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center',
        marginBottom: '24px',
        padding: '20px',
        background: '#fafafa',
        borderRadius: '12px'
      }}>
        {viewMode === 'pie' ? (
          <div style={{ textAlign: 'center' }}>
            <PieChart data={fundingData.brackets} />
            <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
              {fundingData.brackets.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '12px', height: '12px', background: item.color, borderRadius: '2px' }}></div>
                  <span style={{ fontSize: '11px', color: '#475569' }}>{item.label}</span>
                  <span style={{ fontSize: '11px', fontWeight: 'bold' }}>{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ width: '100%' }}>
            <BarChart data={fundingData.brackets} />
          </div>
        )}
      </div>

      {/* Insight */}
      <div style={{ 
        marginTop: '16px', 
        padding: '14px', 
        background: '#eff6ff', 
        borderRadius: '10px',
        borderLeft: '4px solid #3b82f6'
      }}>
        <p style={{ fontSize: '13px', color: '#1e40af' }}>
          💡 <strong>Insight:</strong> Most companies in this search ({fundingData.brackets.reduce((max, b) => b.count > max.count ? b : max, fundingData.brackets[0]).label}) 
          fall into the {
            fundingData.brackets.reduce((max, b) => b.count > max.count ? b : max, fundingData.brackets[0]).label
          } funding range, representing {
            fundingData.brackets.reduce((max, b) => b.count > max.count ? b : max, fundingData.brackets[0]).percentage
          }% of all companies.
        </p>
      </div>
    </div>
  );
};

export default FundingChart;