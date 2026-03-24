// frontend/src/App.jsx
import React from 'react';
import Dashboard from './components/Dashboard';
import './index.css';

function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Removed the header section with the text */}
      <Dashboard />
    </div>
  );
}

export default App;