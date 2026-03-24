import React from 'react';

const StatsDashboard = ({ stats, markets }) => {
  // Provide default values if stats is undefined or missing properties
  const data = {
  total_companies: stats?.total_companies ?? 0,
  total_industries: stats?.markets ?? 0,  // ← CHANGE: use 'markets' instead of 'total_industries'
  total_countries: stats?.countries ?? 0,
  total_relationships: stats?.total_relationships ?? 0,
  // ... rest
};

  // Format large numbers safely
  const formatNumber = (num) => {
    // Check if num is undefined, null, or not a number
    if (num === undefined || num === null || isNaN(num)) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // Format currency safely
  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null || isNaN(amount)) return 'N/A';
    if (amount >= 1000000000) return '$' + (amount / 1000000000).toFixed(1) + 'B';
    if (amount >= 1000000) return '$' + (amount / 1000000).toFixed(1) + 'M';
    if (amount >= 1000) return '$' + (amount / 1000).toFixed(1) + 'K';
    return '$' + amount;
  };

  const mainStats = [
    {
      title: 'Total Companies',
      value: formatNumber(data.total_companies),
      icon: '🏢',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      title: 'Industries',
      value: formatNumber(data.total_industries),
      icon: '🏭',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
    },
    {
      title: 'Countries',
      value: formatNumber(data.total_countries),
      icon: '🌍',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
    },
    {
      title: 'Relationships',
      value: formatNumber(data.total_relationships),
      icon: '🔗',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
    }
  ];

  const StatCard = ({ stat }) => (
    <div className={`${stat.bgColor} rounded-lg p-4 hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
          <p className={`text-2xl font-bold ${stat.textColor}`}>{stat.value}</p>
        </div>
        <span className="text-3xl opacity-80">{stat.icon}</span>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">📊 Knowledge Graph Statistics</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {mainStats.map((stat, index) => (
          <StatCard key={index} stat={stat} />
        ))}
      </div>
      
      {/* Top Markets Section - Now visible */}
      {markets && markets.top_markets && markets.top_markets.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="font-semibold text-gray-700 mb-3">🏆 Top Markets/Industries</h4>
          <div className="space-y-3">
            {markets.top_markets.slice(0, 5).map((market, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 truncate max-w-[150px]">{market.market}</span>
                <div className="flex items-center gap-2 flex-1 ml-4">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(market.count / markets.top_markets[0].count) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 min-w-[40px]">{market.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsDashboard;