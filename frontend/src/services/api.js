// frontend/src/services/api.js
const API_BASE_URL = 'http://localhost:5000';

export const searchCompanies = async (query, limit = 50) => {
  try {
    const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API search error:', error);
    return { results: [], count: 0, error: error.message };
  }
};

export const getStats = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/stats`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API stats error:', error);
    return {};
  }
};

export const getMarkets = async (limit = 10) => {
  try {
    const response = await fetch(`${API_BASE_URL}/markets?limit=${limit}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API markets error:', error);
    return { top_markets: [] };
  }
};