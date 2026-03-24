// frontend/src/components/SearchBar.jsx
import React, { useState } from 'react';
import { searchCompanies } from '../services/api';

const SearchBar = ({ onResults, onLoading }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Allow empty search - will return all companies
    setLoading(true);
    setError('');
    if (onLoading) onLoading(true);
    
    try {
      const results = await searchCompanies(query);
      console.log('🔍 Search results:', results);
      console.log('📊 Results count:', results.count);
      
      if (onResults) {
        onResults(results);
      }
      
      if (results.count === 0 && query.trim()) {
        setError(`No companies found for "${query}"`);
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Error connecting to backend. Make sure server is running on port 5000');
    } finally {
      setLoading(false);
      if (onLoading) onLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '20px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by company name, city, market... (leave empty to see all companies)"
          style={{
            flex: 1,
            padding: '12px 16px',
            fontSize: '16px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            outline: 'none'
          }}
        />
        <button 
          type="submit" 
          disabled={loading}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            background: loading ? '#ccc' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Searching...' : '🔍 Search'}
        </button>
      </form>
      {error && (
        <p style={{ marginTop: '10px', color: '#dc2626', fontSize: '14px' }}>
          {error}
        </p>
      )}
      <div style={{ marginTop: '8px' }}>
        <small style={{ color: '#6b7280' }}>
          💡 Try: waywire | New York | Games | Software | (empty to see all companies)
        </small>
      </div>
    </div>
  );
};

export default SearchBar;