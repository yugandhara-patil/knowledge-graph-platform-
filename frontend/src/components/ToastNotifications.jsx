// frontend/src/components/ToastNotifications.jsx
import React, { useEffect } from 'react';

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onClose]);

  const getStyles = () => {
    switch (type) {
      case 'success':
        return {
          background: '#10b981',
          icon: '✅'
        };
      case 'error':
        return {
          background: '#ef4444',
          icon: '❌'
        };
      case 'warning':
        return {
          background: '#f59e0b',
          icon: '⚠️'
        };
      default:
        return {
          background: '#3b82f6',
          icon: 'ℹ️'
        };
    }
  };

  const styles = getStyles();

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 1000,
      animation: 'slideIn 0.3s ease'
    }}>
      <div style={{
        background: styles.background,
        color: 'white',
        padding: '12px 20px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        minWidth: '280px'
      }}>
        <span style={{ fontSize: '18px' }}>{styles.icon}</span>
        <span style={{ fontSize: '14px', flex: 1 }}>{message}</span>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            fontSize: '16px',
            opacity: 0.7
          }}
        >
          ✕
        </button>
      </div>
      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Toast;