// frontend/src/components/ExportModal.jsx
import React, { useState } from 'react';

const ExportModal = ({ isOpen, onClose, onExport, data, type = 'results' }) => {
  const [format, setFormat] = useState('csv');
  const [exporting, setExporting] = useState(false);

  if (!isOpen) return null;

  const handleExport = async () => {
    setExporting(true);
    try {
      await onExport(format, data);
    } finally {
      setExporting(false);
      onClose();
    }
  };

  const exportOptions = [
    { value: 'csv', label: '📄 CSV', description: 'Excel-compatible format' },
    { value: 'json', label: '📋 JSON', description: 'Raw data format' },
    { value: 'png', label: '🖼️ PNG', description: 'Graph as image' }
  ];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000
    }} onClick={onClose}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        width: '400px',
        maxWidth: '90%',
        padding: '24px'
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
            📥 Export Data
          </h3>
          <button onClick={onClose} style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: '#94a3b8'
          }}>
            ✕
          </button>
        </div>
        
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
          Exporting: <strong>{type === 'results' ? `${data?.count || 0} companies` : 'Current view'}</strong>
        </p>
        
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>Select format</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {exportOptions.map(opt => (
              <label key={opt.value} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                border: format === opt.value ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                background: format === opt.value ? '#eff6ff' : 'white'
              }}>
                <input
                  type="radio"
                  value={opt.value}
                  checked={format === opt.value}
                  onChange={(e) => setFormat(e.target.value)}
                  style={{ cursor: 'pointer' }}
                />
                <div>
                  <div style={{ fontWeight: '500', fontSize: '14px' }}>{opt.label}</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>{opt.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={handleExport}
            disabled={exporting}
            style={{
              flex: 1,
              padding: '12px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: exporting ? 'not-allowed' : 'pointer',
              opacity: exporting ? 0.6 : 1
            }}
          >
            {exporting ? 'Exporting...' : `Export as ${format.toUpperCase()}`}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '12px 20px',
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              color: '#475569'
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;