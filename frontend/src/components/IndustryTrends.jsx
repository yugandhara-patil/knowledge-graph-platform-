// frontend/src/components/IndustryTrends.jsx
import React, { useState, useEffect } from 'react';

const IndustryTrends = () => {
  const [trends, setTrends] = useState(null);
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('chart'); // 'chart' or 'table'

  useEffect(() => {
    fetchIndustryTrends();
  }, []);

  const fetchIndustryTrends = async () => {
    try {
      const response = await fetch('http://localhost:5000/industry-trends');
      const data = await response.json();
      setTrends(data);
      if (data.trends && data.trends.length > 0) {
        setSelectedIndustry(data.trends[0]);
      }
    } catch (error) {
      console.error('Error fetching trends:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>📊 Loading industry trends...</p>
      </div>
    );
  }

  if (!trends || !trends.trends || trends.trends.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', background: '#fef3c7', borderRadius: '12px' }}>
        <p>No industry data available</p>
      </div>
    );
  }

  const maxTotal = Math.max(...trends.trends.map(t => t.total_companies));

  return (
    <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b' }}>
          📈 Industry Growth Trends (1980-2014)
        </h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setViewMode('chart')}
            style={{
              padding: '6px 12px',
              background: viewMode === 'chart' ? '#3b82f6' : '#e2e8f0',
              color: viewMode === 'chart' ? 'white' : '#475569',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            📊 Chart View
          </button>
          <button
            onClick={() => setViewMode('table')}
            style={{
              padding: '6px 12px',
              background: viewMode === 'table' ? '#3b82f6' : '#e2e8f0',
              color: viewMode === 'table' ? 'white' : '#475569',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            📋 Table View
          </button>
        </div>
      </div>

      {/* Industry Ranking */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>Top Industries by Number of Companies</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {trends.trends.slice(0, 10).map((industry, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedIndustry(industry)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                padding: '8px 12px',
                borderRadius: '8px',
                background: selectedIndustry?.industry === industry.industry ? '#eff6ff' : 'transparent',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => {
                if (selectedIndustry?.industry !== industry.industry) {
                  e.currentTarget.style.background = '#f8fafc';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedIndustry?.industry !== industry.industry) {
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <span style={{ width: '30px', fontWeight: 'bold', color: '#3b82f6' }}>#{idx + 1}</span>
              <span style={{ flex: 1, fontWeight: selectedIndustry?.industry === industry.industry ? 'bold' : 'normal' }}>
                {industry.industry}
              </span>
              <span style={{ color: '#64748b' }}>{industry.total_companies.toLocaleString()} companies</span>
              <div style={{ width: '100px', background: '#e2e8f0', borderRadius: '4px', height: '6px' }}>
                <div
                  style={{
                    width: `${(industry.total_companies / maxTotal) * 100}%`,
                    background: '#3b82f6',
                    borderRadius: '4px',
                    height: '6px'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Growth Chart for Selected Industry */}
      {selectedIndustry && (
        <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '24px' }}>
          <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>
            📊 {selectedIndustry.industry} - Year by Year Growth
          </h4>
          
          {viewMode === 'chart' ? (
            <div>
              {/* Chart Bars */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '200px', marginBottom: '16px' }}>
                {selectedIndustry.yearly_data.map((point, idx) => {
                  const maxCount = Math.max(...selectedIndustry.yearly_data.map(p => p.count));
                  const height = maxCount > 0 ? (point.count / maxCount) * 180 : 0;
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: `${height}px`,
                          background: point.count > 0 ? '#3b82f6' : '#e2e8f0',
                          borderRadius: '4px 4px 0 0',
                          transition: 'height 0.3s'
                        }}
                      />
                      <span style={{ fontSize: '10px', color: '#64748b', transform: 'rotate(-45deg)', width: '20px' }}>
                        {point.year % 5 === 0 ? point.year : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
              
              {/* Summary Stats */}
              <div style={{ display: 'flex', gap: '24px', marginTop: '16px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Total Companies</span>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
                    {selectedIndustry.total_companies.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Peak Year</span>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
                    {selectedIndustry.yearly_data.reduce((max, p) => p.count > max.count ? p : max, { year: 0, count: 0 }).year}
                  </p>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Growth Period</span>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
                    1980-2014
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Year</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>Companies Founded</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>Cumulative</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedIndustry.yearly_data.filter(p => p.count > 0 || p.year % 5 === 0).map((point, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '8px' }}>{point.year}</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>{point.count.toLocaleString()}</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>
                        {selectedIndustry.yearly_data.slice(0, idx + 1).reduce((sum, p) => sum + p.count, 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IndustryTrends;