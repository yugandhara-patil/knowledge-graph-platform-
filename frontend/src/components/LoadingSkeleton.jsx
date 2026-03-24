// frontend/src/components/LoadingSkeleton.jsx
import React from 'react';

const LoadingSkeleton = ({ type = 'card', count = 3 }) => {
  const CardSkeleton = () => (
    <div style={{
      border: '1px solid #e2e8f0',
      borderRadius: '12px',
      padding: '16px',
      background: 'white',
      animation: 'pulse 1.5s ease-in-out infinite'
    }}>
      <div style={{
        height: '20px',
        background: '#e2e8f0',
        borderRadius: '4px',
        width: '70%',
        marginBottom: '12px'
      }} />
      <div style={{
        height: '14px',
        background: '#e2e8f0',
        borderRadius: '4px',
        width: '50%',
        marginBottom: '8px'
      }} />
      <div style={{
        height: '14px',
        background: '#e2e8f0',
        borderRadius: '4px',
        width: '60%',
        marginBottom: '8px'
      }} />
      <div style={{
        height: '14px',
        background: '#e2e8f0',
        borderRadius: '4px',
        width: '40%'
      }} />
    </div>
  );

  const GraphSkeleton = () => (
    <div style={{
      height: '400px',
      background: '#f8fafc',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      animation: 'pulse 1.5s ease-in-out infinite'
    }}>
      <div style={{
        width: '200px',
        height: '200px',
        borderRadius: '50%',
        background: '#e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <span style={{ color: '#94a3b8', fontSize: '14px' }}>Loading graph...</span>
      </div>
    </div>
  );

  const TableSkeleton = () => (
    <div style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>
      <div style={{
        height: '40px',
        background: '#e2e8f0',
        borderRadius: '8px',
        marginBottom: '8px'
      }} />
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{
          height: '50px',
          background: '#f1f5f9',
          borderRadius: '8px',
          marginBottom: '8px'
        }} />
      ))}
    </div>
  );

  const renderSkeleton = () => {
    switch (type) {
      case 'graph':
        return <GraphSkeleton />;
      case 'table':
        return <TableSkeleton />;
      default:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${count}, 1fr)`, gap: '16px' }}>
            {[...Array(count)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        );
    }
  };

  return (
    <>
      {renderSkeleton()}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}
      </style>
    </>
  );
};

export default LoadingSkeleton;