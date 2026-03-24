import React, { useState, useEffect } from 'react';
import SearchBar from './SearchBar';
import NodeDetails from './NodeDetails';
import StatsDashboard from './StatsDashboard';
import GraphViewer from './GraphViewer';
import IndustryTrends from './IndustryTrends';
import CompanyCompare from './CompanyCompare';
import FundingChart from './FundingChart';
import FiltersPanel from './FiltersPanel';
import InsightsPanel from './InsightsPanel';
import FavoritesPanel from './FavoritesPanel';
import Toast from './ToastNotifications';
import LoadingSkeleton from './LoadingSkeleton';
import ShareModal from './ShareModal';
import ExportModal from './ExportModal';
import ChatBot from './ChatBot';
import { getStats, getMarkets } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [searchResults, setSearchResults] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [stats, setStats] = useState(null);
  const [markets, setMarkets] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [graphData, setGraphData] = useState(null);
  const [activeTab, setActiveTab] = useState('explore');
  const [viewMode, setViewMode] = useState('graph');
  const [filters, setFilters] = useState({
    industry: 'all',
    location: 'all',
    status: 'all',
    minFunding: 0,
    maxFunding: 100000000,
    minYear: 1980,
    maxYear: 2024
  });
  const [toast, setToast] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const statsData = await getStats();
        const marketsData = await getMarkets();
        setStats(statsData);
        setMarkets(marketsData);
      } catch (error) {
        console.error('Error loading initial data:', error);
        showToast('Failed to load statistics', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);

  const handleSearchResults = (results) => {
    setSearchResults(results);
    setGraphData(results);
    setSelectedCompany(null);
    setActiveTab('explore');
    if (results.count === 0) {
      showToast(`No companies found for "${results.query}"`, 'warning');
    } else {
      showToast(`Found ${results.count} companies`, 'success');
    }
  };

  const handleCompanyClick = (company) => setSelectedCompany(company);

  const handleAddToFavorites = (company) => {
    if (window.addToFavoritesGlobal) {
      window.addToFavoritesGlobal(company);
      showToast(`Added ${company.name} to favorites`, 'success');
    } else {
      showToast(`⭐ ${company.name} - Click the star in Favorites panel!`, 'info');
    }
  };

  const handleInsightClick = (insight) => {
    if (insight) handleSearchResults({ query: insight, results: [], count: 0 });
  };

  const fetchFilteredCompanies = async (filters) => {
    setSearchLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/search?q=&limit=50000`);
      const data = await response.json();
      if (data.results) {
        let filtered = [...data.results];
        if (filters.industry !== 'all') filtered = filtered.filter(c => c.market === filters.industry);
        if (filters.location !== 'all') filtered = filtered.filter(c => c.city === filters.location);
        if (filters.status !== 'all') filtered = filtered.filter(c => c.status === filters.status);
        filtered = filtered.filter(c => {
          let f = parseFloat(String(c.funding_total_usd).replace(/[$,\s]/g, ''));
          if (isNaN(f)) f = 0;
          return f >= filters.minFunding && f <= filters.maxFunding;
        });
        filtered = filtered.filter(c => {
          let y = parseInt(c.founded_year);
          if (isNaN(y)) y = 0;
          return y >= filters.minYear && y <= filters.maxYear;
        });
        const results = { query: 'filtered', results: filtered.slice(0, 50), count: filtered.length };
        setSearchResults(results);
        setGraphData(results);
        showToast(`Found ${results.count} companies matching filters`, 'success');
      }
    } catch (error) {
      showToast('Error applying filters', 'error');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
    if (searchResults && searchResults.results && searchResults.results.length > 0) {
      let filtered = [...searchResults.results];
      if (newFilters.industry !== 'all') filtered = filtered.filter(c => c.market === newFilters.industry);
      if (newFilters.location !== 'all') filtered = filtered.filter(c => c.city === newFilters.location);
      if (newFilters.status !== 'all') filtered = filtered.filter(c => c.status === newFilters.status);
      filtered = filtered.filter(c => {
        let f = parseFloat(String(c.funding_total_usd).replace(/[$,\s]/g, ''));
        if (isNaN(f)) f = 0;
        return f >= newFilters.minFunding && f <= newFilters.maxFunding;
      });
      filtered = filtered.filter(c => {
        let y = parseInt(c.founded_year);
        if (isNaN(y)) y = 0;
        return y >= newFilters.minYear && y <= newFilters.maxYear;
      });
      const updatedResults = { ...searchResults, results: filtered, count: filtered.length };
      setSearchResults(updatedResults);
      setGraphData(updatedResults);
      showToast(`Filtered to ${filtered.length} companies`, 'info');
    } else {
      fetchFilteredCompanies(newFilters);
    }
  };

  const handleResetFilters = () => {
    const defaultFilters = { industry: 'all', location: 'all', status: 'all', minFunding: 0, maxFunding: 100000000, minYear: 1980, maxYear: 2024 };
    setFilters(defaultFilters);
    if (graphData) {
      setSearchResults(graphData);
      setGraphData(graphData);
      showToast('Filters reset', 'info');
    } else {
      handleSearchResults({ query: '', results: [], count: 0 });
    }
  };

  const handleExport = async (format, data) => {
    setIsLoading(true);
    try {
      if (format === 'csv') {
        const headers = ['Name', 'Market', 'City', 'State', 'Country', 'Status', 'Funding', 'Founded'];
        const rows = data.results.map(c => [c.name, c.market, c.city, c.state, c.country, c.status, c.funding_total_usd, c.founded_year]);
        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `knowledge-graph-export-${Date.now()}.csv`; a.click();
        URL.revokeObjectURL(url);
        showToast('Exported as CSV', 'success');
      } else if (format === 'json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `knowledge-graph-export-${Date.now()}.json`; a.click();
        URL.revokeObjectURL(url);
        showToast('Exported as JSON', 'success');
      }
    } catch (error) {
      showToast('Export failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getShareUrl = () => `${window.location.origin}${window.location.pathname}?q=${encodeURIComponent(searchResults?.query || '')}`;

  const getIndustriesFromSearchResults = () => {
    if (!searchResults?.results?.length) return [];
    return [...new Set(searchResults.results.map(c => c.market).filter(m => m && m !== 'N/A' && m !== 'Unknown'))];
  };

  const getLocationsFromSearchResults = () => {
    if (!searchResults?.results?.length) return [];
    return [...new Set(searchResults.results.map(c => c.city).filter(c => c && c !== 'N/A' && c !== 'Unknown'))].slice(0, 30);
  };

  const handleSort = (results, sortType) => {
    if (!results?.results) return results;
    const sorted = [...results.results];
    if (sortType === 'funding') sorted.sort((a, b) => (parseFloat(String(b.funding_total_usd).replace(/[$,\s]/g, '')) || 0) - (parseFloat(String(a.funding_total_usd).replace(/[$,\s]/g, '')) || 0));
    else if (sortType === 'year') sorted.sort((a, b) => (b.founded_year || 0) - (a.founded_year || 0));
    else if (sortType === 'name') sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    else return results;
    const sortedResults = { ...results, results: sorted };
    setSearchResults(sortedResults);
    setGraphData(sortedResults);
    return sortedResults;
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <LoadingSkeleton type="graph" />
        <p className="loading-text">Loading dashboard data...</p>
        <p className="loading-subtext">Make sure backend is running on port 5000</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="2.5"/>
              <circle cx="4"  cy="5"  r="1.5"/><circle cx="20" cy="5"  r="1.5"/>
              <circle cx="4"  cy="19" r="1.5"/><circle cx="20" cy="19" r="1.5"/>
              <line x1="5.5" y1="6"  x2="10.5" y2="10.5"/>
              <line x1="18.5" y1="6"  x2="13.5" y2="10.5"/>
              <line x1="5.5" y1="18" x2="10.5" y2="13.5"/>
              <line x1="18.5" y1="18" x2="13.5" y2="13.5"/>
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">Knowledge Graph</span>
            <span className="brand-sub">Platform</span>
          </div>
        </div>

        {/* User */}
        <div className="sidebar-user">
          <div className="user-avatar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div className="user-info">
            <span className="user-name">Mark Johnson</span>
            <span className="user-welcome">Welcome Back</span>
          </div>
        </div>

        {/* Primary Nav */}
        <nav className="sidebar-nav">
          {[
            { id: 'explore',   label: 'Explore',   iconPath: 'M21 21l-4.35-4.35M11 19A8 8 0 1 0 11 3a8 8 0 0 0 0 16z' },
            { id: 'analytics', label: 'Analytics', iconPath: 'M22 12l-4 4-4-4M2 12l4-4 4 4M12 2v20' },
            { id: 'compare',   label: 'Compare',   iconPath: 'M18 20V10M12 20V4M6 20v-6' },
            { id: 'stats',     label: 'Stats',     iconPath: 'M3 3h18v18H3zM8 17V9M12 17V7M16 17v-4' },
          ].map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'nav-item--active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {activeTab === item.id && <span className="nav-active-bar" />}
              <svg className="nav-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.iconPath}/>
              </svg>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* PERSONAL SECTION - REMOVED */}
        {/* The entire Personal section with Favorites, Messages, Settings and Logout has been removed */}
      </aside>

      {/* MAIN WRAPPER */}
      <div className="main-wrapper">
        {/* Top Bar */}
        <header className="topbar">
          <div className="topbar-left">
            <h1 className="topbar-title">Knowledge Graph Platform</h1>
            <p className="topbar-subtitle">AI-Powered Enterprise Intelligence</p>
          </div>
          <div className="topbar-right">
            {stats && (
              <>
                <span className="topbar-pill">📈 {stats.total_companies?.toLocaleString()} companies</span>
                <span className="topbar-pill">🌍 {stats.countries} countries</span>
                <span className="topbar-pill">🏙️ {stats.markets} markets</span>
              </>
            )}
            <button className="topbar-icon-btn" aria-label="Notifications">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </button>
            <button className="topbar-icon-btn" aria-label="Help">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <div className="page-body">

          {/* EXPLORE TAB */}
          {activeTab === 'explore' && (
            <div className="explore-layout">

              {/* Left: Filters + Favorites */}
              <aside className="left-col">
                <div className="panel-card">
                  <FiltersPanel
                    filters={filters}
                    onApply={handleApplyFilters}
                    onReset={handleResetFilters}
                    availableIndustries={getIndustriesFromSearchResults()}
                    availableLocations={getLocationsFromSearchResults()}
                  />
                </div>
                <div className="panel-card" style={{ marginTop: '16px' }}>
                  <FavoritesPanel onSelectCompany={handleCompanyClick} />
                </div>
              </aside>

              {/* Center */}
              <main className="center-col">
                {/* Search card */}
                <div className="search-card">
                  <SearchBar onResults={handleSearchResults} onLoading={setSearchLoading} />
                  <div className="quick-tags">
                    {['waywire', 'New York', 'Biotechnology', 'Software', 'London', '2012'].map(tag => (
                      <button key={tag} className="quick-tag" onClick={() => handleSearchResults({ query: tag, results: [], count: 0 })}>
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {searchLoading && <LoadingSkeleton type="graph" />}

                {/* Toolbar */}
                {searchResults?.results?.length > 0 && (
                  <div className="results-toolbar">
                    <div className="view-toggle">
                      {[{ id: 'graph', label: '🕸️ Graph' }, { id: 'grid', label: '⊞ Grid' }, { id: 'list', label: '≡ List' }].map(v => (
                        <button key={v.id} className={`vtbtn ${viewMode === v.id ? 'vtbtn--on' : ''}`} onClick={() => setViewMode(v.id)}>
                          {v.label}
                        </button>
                      ))}
                    </div>
                    <div className="toolbar-right">
                      <span className="sort-label">Sort by:</span>
                      <select className="sort-select" value={sortBy} onChange={e => { setSortBy(e.target.value); handleSort(searchResults, e.target.value); }}>
                        <option value="relevance">Relevance</option>
                        <option value="funding">Funding (High to Low)</option>
                        <option value="year">Year (Newest First)</option>
                        <option value="name">Name (A-Z)</option>
                      </select>
                      <button className="action-btn" onClick={() => setShowExportModal(true)}>📥 Export</button>
                      <button className="action-btn" onClick={() => setShowShareModal(true)}>🔗 Share</button>
                    </div>
                  </div>
                )}

                {/* Graph */}
                {searchResults?.results?.length > 0 && viewMode === 'graph' && (
                  <div className="panel-card">
                    <h2 className="section-title">📊 Knowledge Graph</h2>
                    <div className="graph-viewport">
                      <GraphViewer searchResults={graphData} selectedCompany={selectedCompany} onNodeClick={handleCompanyClick} />
                    </div>
                  </div>
                )}

                {/* Grid */}
                {searchResults?.results?.length > 0 && viewMode === 'grid' && (
                  <div>
                    <h2 className="section-title" style={{ marginBottom: '16px' }}>📋 Results ({searchResults.count} companies)</h2>
                    <div className="company-grid">
                      {searchResults.results.map((company, idx) => (
                        <div key={idx} className={`company-card ${selectedCompany?.name === company.name ? 'company-card--sel' : ''}`} onClick={() => handleCompanyClick(company)}>
                          <h3 className="company-name">{company.name}</h3>
                          <div className="company-meta">
                            <p><b>Market:</b> {company.market}</p>
                            <p><b>Location:</b> {company.city}, {company.state}</p>
                            <p><b>Status:</b> {company.status}</p>
                            <p><b>Funding:</b> ${company.funding_total_usd}</p>
                            <p><b>Founded:</b> {company.founded_year}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* List */}
                {searchResults?.results?.length > 0 && viewMode === 'list' && (
                  <div>
                    <h2 className="section-title" style={{ marginBottom: '16px' }}>📋 Results ({searchResults.count} companies)</h2>
                    <div className="table-wrap">
                      <table className="results-table">
                        <thead>
                          <tr>
                            <th>Company</th><th>Market</th><th>Location</th><th>Status</th>
                            <th style={{ textAlign: 'right' }}>Funding</th>
                            <th style={{ textAlign: 'right' }}>Founded</th>
                          </tr>
                        </thead>
                        <tbody>
                          {searchResults.results.map((company, idx) => (
                            <tr key={idx} onClick={() => handleCompanyClick(company)} className={selectedCompany?.name === company.name ? 'tr--sel' : ''}>
                              <td className="td-bold">{company.name}</td>
                              <td>{company.market}</td>
                              <td>{company.city}, {company.state}</td>
                              <td><span className={`status-pill status--${company.status}`}>{company.status}</span></td>
                              <td style={{ textAlign: 'right' }}>${company.funding_total_usd}</td>
                              <td style={{ textAlign: 'right', color: '#64748b' }}>{company.founded_year}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Selected company details */}
                {selectedCompany && (
                  <div className="panel-card" style={{ marginTop: '24px' }}>
                    <h2 className="section-title">🏢 Company Details</h2>
                    <NodeDetails company={selectedCompany} onAddToFavorites={handleAddToFavorites} />
                  </div>
                )}

                {/* No results */}
                {searchResults?.results?.length === 0 && !searchLoading && (
                  <div className="empty-warning">
                    <p className="empty-title">❌ No companies found for "{searchResults.query}"</p>
                    <p className="empty-hint">Try: waywire, New York, Biotechnology, CA, or acquired</p>
                    <button className="btn-primary" onClick={handleResetFilters}>Reset Filters</button>
                  </div>
                )}

                {/* Welcome / default state */}
                {!searchResults && !searchLoading && stats && (
                  <div className="stats-row">
                    <div className="stat-mini">
                      <span className="stat-mini-label">COMPANIES</span>
                      <span className="stat-mini-value">{stats.total_companies?.toLocaleString()}</span>
                      <span className="stat-mini-badge">↗ +17%</span>
                    </div>
                    <div className="stat-mini">
                      <span className="stat-mini-label">COUNTRIES</span>
                      <span className="stat-mini-value">{stats.countries}</span>
                      <span className="stat-mini-badge">↗ +23%</span>
                    </div>
                    <div className="stat-mini">
                      <span className="stat-mini-label">MARKETS</span>
                      <span className="stat-mini-value">{stats.markets}</span>
                      <button className="stat-mini-link">Explore →</button>
                    </div>
                  </div>
                )}
              </main>

              {/* Right: AI Insights */}
              <aside className="right-col">
                <div className="panel-card">
                  <div className="insights-header">
                    <span className="insights-spark">✦</span>
                    <h3 className="insights-title">AI Insights</h3>
                  </div>
                  <InsightsPanel results={searchResults} onInsightClick={handleInsightClick} />
                </div>
              </aside>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <div className="tab-view">
              <div className="panel-card">
                <h2 className="section-title">📈 Industry Growth Trends</h2>
                <IndustryTrends />
              </div>
              <div className="panel-card" style={{ marginTop: '24px' }}>
                <h2 className="section-title">💰 Funding Distribution</h2>
                <FundingChart searchResults={searchResults || { results: [] }} />
              </div>
              {!searchResults && (
                <div className="info-tip">💡 Tip: Try searching for companies first to see funding distribution for your search results!</div>
              )}
            </div>
          )}

          {/* COMPARE TAB */}
          {activeTab === 'compare' && <div className="tab-view"><CompanyCompare /></div>}

          {/* STATS TAB */}
          {activeTab === 'stats' && <div className="tab-view"><StatsDashboard stats={stats} markets={markets} /></div>}
        </div>
      </div>

      {/* ChatBot */}
      <ChatBot onQuery={handleSearchResults} />

      {/* Overlays */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} shareUrl={getShareUrl()} searchQuery={searchResults?.query} resultsCount={searchResults?.count} />
      <ExportModal isOpen={showExportModal} onClose={() => setShowExportModal(false)} onExport={handleExport} data={searchResults} type="results" />
    </div>
  );
};

export default Dashboard;