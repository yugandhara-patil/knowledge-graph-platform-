// frontend/src/components/InsightsPanel.jsx
import React from 'react';

const InsightsPanel = ({ results, onInsightClick }) => {
  if (!results || !results.results || results.results.length === 0) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>
          💡 AI Insights
        </h3>
        <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', padding: '20px' }}>
          No data to analyze. Try searching for companies!
        </p>
      </div>
    );
  }

  const companies = results.results;
  
  // Calculate insights
  const topCompaniesByFunding = [...companies]
    .sort((a, b) => {
      const fundingA = parseFloat(String(a.funding_total_usd).replace(/[$,]/g, '').replace(/\s/g, '')) || 0;
      const fundingB = parseFloat(String(b.funding_total_usd).replace(/[$,]/g, '').replace(/\s/g, '')) || 0;
      return fundingB - fundingA;
    })
    .slice(0, 5);

  const industryCount = {};
  const locationCount = {};
  const statusCount = { operating: 0, acquired: 0, closed: 0, other: 0 };
  let totalFunding = 0;
  let companiesWithFunding = 0;

  companies.forEach(company => {
    // Industry count
    const industry = company.market || 'Unknown';
    industryCount[industry] = (industryCount[industry] || 0) + 1;
    
    // Location count
    const location = company.city || 'Unknown';
    locationCount[location] = (locationCount[location] || 0) + 1;
    
    // Status count
    const status = company.status?.toLowerCase() || 'other';
    if (statusCount[status] !== undefined) {
      statusCount[status]++;
    } else {
      statusCount.other++;
    }
    
    // Total funding
    let funding = company.funding_total_usd;
    if (funding && funding !== 'N/A' && funding !== '0' && funding !== '') {
      let cleanFunding = String(funding).replace(/[$,]/g, '').replace(/\s/g, '');
      let amount = parseFloat(cleanFunding);
      if (!isNaN(amount)) {
        totalFunding += amount;
        companiesWithFunding++;
      }
    }
  });

  const topIndustries = Object.entries(industryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  const topLocations = Object.entries(locationCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const averageFunding = companiesWithFunding > 0 ? totalFunding / companiesWithFunding : 0;
  const formatCurrency = (amount) => {
    if (amount >= 1000000000) return `$${(amount / 1000000000).toFixed(1)}B`;
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount.toFixed(0)}`;
  };

  const formatShortCurrency = (amount) => {
    if (amount >= 1000000000) return `$${(amount / 1000000000).toFixed(1)}B`;
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount.toFixed(0)}`;
  };

  const operatingPercentage = ((statusCount.operating / companies.length) * 100).toFixed(1);
  const acquiredPercentage = ((statusCount.acquired / companies.length) * 100).toFixed(1);

  const insights = [
    {
      icon: "🏆",
      text: `Top companies by funding: ${topCompaniesByFunding.slice(0, 3).map(c => c.name).join(', ')}`,
      highlight: topCompaniesByFunding[0]?.name
    },
    {
      icon: "🏭",
      text: `Most active industry: ${topIndustries[0]?.[0]} (${topIndustries[0]?.[1]} companies)`,
      highlight: topIndustries[0]?.[0]
    },
    {
      icon: "📍",
      text: `Top location: ${topLocations[0]?.[0]} with ${topLocations[0]?.[1]} companies`,
      highlight: topLocations[0]?.[0]
    },
    {
      icon: "📊",
      text: `${operatingPercentage}% of companies are operating, ${acquiredPercentage}% have been acquired`,
      highlight: `${operatingPercentage}% operating`
    },
    {
      icon: "💰",
      text: `Average funding: ${formatCurrency(averageFunding)} | Total: ${formatCurrency(totalFunding)}`,
      highlight: formatCurrency(averageFunding)
    }
  ];

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>
        💡 AI Insights
      </h3>
      
      {/* Top Companies Card */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '10px',
        padding: '14px',
        marginBottom: '16px',
        color: 'white'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '20px' }}>🏆</span>
          <span style={{ fontSize: '13px', opacity: 0.9 }}>Top Funded Company</span>
        </div>
        <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
          {topCompaniesByFunding[0]?.name || 'N/A'}
        </p>
        <p style={{ fontSize: '12px', opacity: 0.8 }}>
          {formatShortCurrency(parseFloat(String(topCompaniesByFunding[0]?.funding_total_usd).replace(/[$,]/g, '').replace(/\s/g, '')) || 0)}
        </p>
      </div>
      
      {/* Insights List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {insights.map((insight, idx) => (
          <div
            key={idx}
            onClick={() => onInsightClick && onInsightClick(insight.highlight)}
            style={{
              padding: '12px',
              background: '#f8fafc',
              borderRadius: '8px',
              cursor: onInsightClick ? 'pointer' : 'default',
              transition: 'background 0.2s',
              borderLeft: `3px solid ${idx === 0 ? '#3b82f6' : '#e2e8f0'}`
            }}
            onMouseEnter={(e) => {
              if (onInsightClick) e.currentTarget.style.background = '#f1f5f9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f8fafc';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span>{insight.icon}</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: '#1e293b' }}>
                {insight.text.split(insight.highlight || '')[0]}
                {insight.highlight && (
                  <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>{insight.highlight}</span>
                )}
                {insight.text.split(insight.highlight || '')[1]}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Quick Stats */}
      <div style={{
        marginTop: '16px',
        paddingTop: '12px',
        borderTop: '1px solid #e2e8f0',
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px'
      }}>
        <div>
          <p style={{ fontSize: '10px', color: '#64748b' }}>Companies</p>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
            {companies.length}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '10px', color: '#64748b' }}>Industries</p>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
            {Object.keys(industryCount).length}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '10px', color: '#64748b' }}>Locations</p>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
            {Object.keys(locationCount).length}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '10px', color: '#64748b' }}>Total Funding</p>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#3b82f6' }}>
            {formatShortCurrency(totalFunding)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default InsightsPanel;