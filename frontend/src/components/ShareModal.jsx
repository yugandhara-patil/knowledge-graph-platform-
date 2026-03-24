// frontend/src/components/ShareModal.jsx
import React, { useState } from 'react';

const ShareModal = ({ isOpen, onClose, shareUrl, searchQuery, resultsCount }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const embedCode = `<iframe 
  src="${shareUrl}" 
  width="100%" 
  height="600" 
  frameborder="0"
  style="border: 1px solid #e2e8f0; border-radius: 12px;"
></iframe>`;

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnTwitter = () => {
    const text = `Check out this knowledge graph for "${searchQuery}" - found ${resultsCount} companies!`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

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
        width: '500px',
        maxWidth: '90%',
        maxHeight: '80vh',
        overflow: 'auto',
        padding: '24px'
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>
            🔗 Share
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
        
        {/* Social Share */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>Share on social media</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={shareOnTwitter}
              style={{
                flex: 1,
                padding: '10px',
                background: '#1da1f2',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              🐦 Twitter
            </button>
            <button
              onClick={shareOnLinkedIn}
              style={{
                flex: 1,
                padding: '10px',
                background: '#0077b5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              🔗 LinkedIn
            </button>
          </div>
        </div>
        
        {/* Copy Link */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>Shareable link</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={shareUrl}
              readOnly
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '12px',
                background: '#f8fafc'
              }}
            />
            <button
              onClick={handleCopyLink}
              style={{
                padding: '10px 16px',
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
        
        {/* Embed Code */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>Embed in website</p>
          <textarea
            value={embedCode}
            readOnly
            rows="4"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '11px',
              background: '#f8fafc',
              fontFamily: 'monospace'
            }}
          />
          <button
            onClick={handleCopyEmbed}
            style={{
              marginTop: '8px',
              padding: '6px 12px',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Copy embed code
          </button>
        </div>
        
        {/* QR Code */}
        <div style={{ textAlign: 'center', padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>Scan with your phone</p>
          <div style={{
            width: '120px',
            height: '120px',
            background: 'white',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #e2e8f0',
            borderRadius: '8px'
          }}>
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>QR Code</span>
          </div>
          <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '8px' }}>
            {searchQuery ? `Search: "${searchQuery}"` : 'Current view'}
          </p>
        </div>
        
        <button
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '12px',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            color: '#475569'
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ShareModal;