// frontend/src/components/FavoritesPanel.jsx
import React, { useState, useEffect } from 'react';

const FavoritesPanel = ({ onSelectCompany }) => {
  const [favorites, setFavorites] = useState([]);
  const [notes, setNotes] = useState({});

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('favoriteCompanies');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
    const savedNotes = localStorage.getItem('favoriteNotes');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('favoriteCompanies', JSON.stringify(favorites));
    localStorage.setItem('favoriteNotes', JSON.stringify(notes));
  }, [favorites, notes]);

  const addToFavorites = (company) => {
    if (!favorites.some(f => f.name === company.name)) {
      const newFavorites = [...favorites, company];
      setFavorites(newFavorites);
      return true;
    }
    return false;
  };

  const removeFromFavorites = (companyName) => {
    const newFavorites = favorites.filter(f => f.name !== companyName);
    setFavorites(newFavorites);
  };

  const updateNote = (companyName, note) => {
    setNotes(prev => ({ ...prev, [companyName]: note }));
  };

  // Make addToFavorites available globally so NodeDetails can use it
  if (typeof window !== 'undefined') {
    window.addToFavoritesGlobal = addToFavorites;
  }

  if (favorites.length === 0) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginTop: '20px'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '12px' }}>
          ⭐ Favorites
        </h3>
        <div style={{
          textAlign: 'center',
          padding: '30px 20px',
          background: '#f8fafc',
          borderRadius: '8px'
        }}>
          <span style={{ fontSize: '32px', opacity: 0.5 }}>⭐</span>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '8px' }}>
            No favorites yet
          </p>
          <p style={{ fontSize: '11px', color: '#94a3b8' }}>
            Click the star on any company to save it here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      marginTop: '20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b' }}>
          ⭐ Favorites ({favorites.length})
        </h3>
        <button
          onClick={() => {
            if (confirm('Remove all favorites?')) {
              setFavorites([]);
              setNotes({});
            }
          }}
          style={{
            fontSize: '11px',
            padding: '4px 8px',
            background: '#fee2e2',
            color: '#ef4444',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Clear All
        </button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
        {favorites.map((company, idx) => (
          <div
            key={idx}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '12px',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div
                onClick={() => onSelectCompany && onSelectCompany(company)}
                style={{ flex: 1, cursor: 'pointer' }}
              >
                <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}>
                  {company.name}
                </h4>
                <p style={{ fontSize: '11px', color: '#64748b' }}>
                  {company.market} • {company.city}
                </p>
                <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
                  💰 {company.funding_total_usd !== '0' ? `$${company.funding_total_usd}` : 'N/A'}
                </p>
              </div>
              <button
                onClick={() => removeFromFavorites(company.name)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ef4444',
                  cursor: 'pointer',
                  fontSize: '16px',
                  padding: '4px'
                }}
              >
                ✕
              </button>
            </div>
            
            {/* Notes section */}
            <div style={{ marginTop: '8px' }}>
              <textarea
                value={notes[company.name] || ''}
                onChange={(e) => updateNote(company.name, e.target.value)}
                placeholder="Add a note..."
                style={{
                  width: '100%',
                  padding: '6px',
                  fontSize: '11px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  background: '#f8fafc',
                  resize: 'vertical'
                }}
                rows="2"
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* Export favorites button */}
      <button
        onClick={() => {
          const exportData = {
            favorites: favorites.map(f => ({
              name: f.name,
              market: f.market,
              city: f.city,
              funding: f.funding_total_usd,
              note: notes[f.name] || ''
            }))
          };
          const dataStr = JSON.stringify(exportData, null, 2);
          const blob = new Blob([dataStr], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'favorites.json';
          a.click();
          URL.revokeObjectURL(url);
        }}
        style={{
          width: '100%',
          marginTop: '16px',
          padding: '8px',
          background: '#f1f5f9',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '12px',
          color: '#475569'
        }}
      >
        📥 Export Favorites
      </button>
    </div>
  );
};

export default FavoritesPanel;