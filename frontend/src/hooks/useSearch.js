// frontend/src/hooks/useSearch.js
import { useState } from 'react';
import { searchCompanies } from '../services/api';

export const useSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [count, setCount] = useState(0);

  const search = async (query) => {
    if (!query.trim()) {
      setResults([]);
      setCount(0);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await searchCompanies(query);
      setResults(data.results || []);
      setCount(data.count || 0);
    } catch (err) {
      setError(err.message);
      setResults([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  };

  return { results, loading, error, count, search };
};