import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3002/api';

export default function FeatureFlagDemo() {
  const [flags, setFlags] = useState({});
  const [userId, setUserId] = useState('user-123');
  const [userFeatures, setUserFeatures] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFlags();
    fetchUserFeatures();
  }, []);

  useEffect(() => {
    fetchUserFeatures();
  }, [userId]);

  const fetchFlags = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/flags`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      setFlags(data.flags);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching flags:', error);
      setError('Failed to fetch flags. Make sure the backend server is running on http://localhost:3002');
      setLoading(false);
    }
  };

  const fetchUserFeatures = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/user-features/${userId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      setUserFeatures(data.features);
    } catch (error) {
      console.error('Error fetching user features:', error);
      setError('Failed to fetch user features. Make sure the backend server is running on http://localhost:3002');
    }
  };

  const toggleFlag = async (flagName) => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/flags/${flagName}/toggle`, { method: 'POST' });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      fetchFlags();
      fetchUserFeatures();
    } catch (error) {
      console.error('Error toggling flag:', error);
      setError('Failed to toggle flag. Make sure the backend server is running on http://localhost:3002');
    }
  };

  const updateRollout = async (flagName, percentage) => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/flags/${flagName}/rollout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ percentage: parseInt(percentage) })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      fetchFlags();
      fetchUserFeatures();
    } catch (error) {
      console.error('Error updating rollout:', error);
      setError('Failed to update rollout. Make sure the backend server is running on http://localhost:3002');
    }
  };

  const resetFlags = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/flags/reset`, { method: 'POST' });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      fetchFlags();
      fetchUserFeatures();
    } catch (error) {
      console.error('Error resetting flags:', error);
      setError('Failed to reset flags. Make sure the backend server is running on http://localhost:3002');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  const isDarkMode = userFeatures.darkMode;

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto p-6">
        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">🚩 Feature Flag Demo</h1>
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
            Control feature rollout without redeploying
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Admin Panel */}
          <div className="lg:col-span-2">
            <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Admin Panel</h2>
                <button
                  onClick={resetFlags}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                >
                  Reset All
                </button>
              </div>

              <div className="space-y-6">
                {Object.entries(flags).map(([name, flag]) => (
                  <div key={name} className={`p-4 rounded-lg border ${isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'}`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-semibold capitalize">
                            {name.replace(/([A-Z])/g, ' $1').trim()}
                          </h3>
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            flag.enabled && flag.rollout === 100
                              ? 'bg-green-500 text-white'
                              : flag.rollout > 0
                              ? 'bg-yellow-500 text-white'
                              : 'bg-gray-500 text-white'
                          }`}>
                            {flag.enabled && flag.rollout === 100 
                              ? 'LIVE' 
                              : flag.rollout > 0 
                              ? `${flag.rollout}% ROLLOUT` 
                              : 'OFF'}
                          </span>
                        </div>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {flag.description}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleFlag(name)}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${
                          flag.enabled
                            ? 'bg-green-500 hover:bg-green-600 text-white'
                            : 'bg-gray-500 hover:bg-gray-600 text-white'
                        }`}
                      >
                        {flag.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center gap-3">
                        <label className="text-sm font-medium w-20">Rollout:</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={flag.rollout}
                          onChange={(e) => updateRollout(name, e.target.value)}
                          className="flex-1"
                        />
                        <span className="text-sm font-semibold w-12 text-right">{flag.rollout}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User Simulator */}
          <div className="space-y-6">
            <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h2 className="text-xl font-bold mb-4">User Simulator</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">User ID</label>
                  <input
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    placeholder="Enter user ID"
                  />
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <h3 className="font-semibold mb-3">Active Features:</h3>
                  <div className="space-y-2">
                    {Object.entries(userFeatures).map(([feature, enabled]) => (
                      <div key={feature} className="flex items-center justify-between">
                        <span className="text-sm capitalize">
                          {feature.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          enabled ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
                        }`}>
                          {enabled ? '✓ ON' : '✗ OFF'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => setUserId(`user-${Math.floor(Math.random() * 1000)}`)}
                    className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                  >
                    Generate Random User
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Test Users */}
            <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h2 className="text-xl font-bold mb-4">Quick Test</h2>
              <div className="space-y-2">
                {['user-1', 'user-50', 'user-100', 'user-500'].map(testUser => (
                  <button
                    key={testUser}
                    onClick={() => setUserId(testUser)}
                    className={`w-full px-4 py-2 rounded-lg transition ${
                      userId === testUser
                        ? 'bg-blue-500 text-white'
                        : isDarkMode
                        ? 'bg-gray-700 hover:bg-gray-600 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                    }`}
                  >
                    {testUser}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Feature Demo */}
        <div className="mt-6">
          <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className="text-2xl font-bold mb-4">
              Live Preview for {userId}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Dashboard Version */}
              <div className={`p-4 rounded-lg border-2 ${
                userFeatures.newDashboard
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                  : isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-300 bg-gray-100'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📊</span>
                  <h3 className="font-bold">Dashboard</h3>
                </div>
                <p className="text-sm">
                  {userFeatures.newDashboard 
                    ? '🎉 New Dashboard v2 - Enhanced widgets & real-time updates' 
                    : 'Legacy Dashboard v1 - Classic view'}
                </p>
              </div>

              {/* API Version */}
              <div className={`p-4 rounded-lg border-2 ${
                userFeatures.betaAPI
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900'
                  : isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-300 bg-gray-100'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🔌</span>
                  <h3 className="font-bold">API</h3>
                </div>
                <p className="text-sm">
                  {userFeatures.betaAPI 
                    ? '⚡ Beta API v2 - 50% faster response times' 
                    : 'Stable API v1 - Production ready'}
                </p>
              </div>

              {/* Analytics */}
              <div className={`p-4 rounded-lg border-2 ${
                userFeatures.advancedAnalytics
                  ? 'border-green-500 bg-green-50 dark:bg-green-900'
                  : isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-300 bg-gray-100'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📈</span>
                  <h3 className="font-bold">Analytics</h3>
                </div>
                <p className="text-sm">
                  {userFeatures.advancedAnalytics 
                    ? '🎯 Advanced Analytics - ML predictions & custom reports' 
                    : 'Basic Analytics - Standard metrics'}
                </p>
              </div>

              {/* Theme */}
              <div className={`p-4 rounded-lg border-2 ${
                userFeatures.darkMode
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900'
                  : isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-300 bg-gray-100'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{userFeatures.darkMode ? '🌙' : '☀️'}</span>
                  <h3 className="font-bold">Theme</h3>
                </div>
                <p className="text-sm">
                  {userFeatures.darkMode 
                    ? '🌙 Dark Mode - Easy on the eyes' 
                    : '☀️ Light Mode - Classic bright theme'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}