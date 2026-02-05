import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:3003';

export default function AuthTokenRecoveryDemo() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [tokenVersion, setTokenVersion] = useState(null);
  const [needsMigration, setNeedsMigration] = useState(false);
  const [tokenState, setTokenState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVulnerability, setShowVulnerability] = useState(false);

  // Form state
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  // Fetch token state
  useEffect(() => {
    fetchTokenState();
  }, []);

  // Check token status
  useEffect(() => {
    if (token) {
      checkTokenStatus();
    }
  }, [token]);

  const fetchTokenState = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/token-state`);
      const data = await response.json();
      setTokenState(data);
      setShowVulnerability(data.recoveryInitiated);
    } catch (err) {
      console.error('Error fetching token state:', err);
    }
  };

  const checkTokenStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/protected`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setTokenVersion(data.tokenVersion);
        setNeedsMigration(data.needsMigration);
        
        // Auto-update token if migration is needed
        if (data.newToken) {
          setToken(data.newToken);
          localStorage.setItem('token', data.newToken);
        }
      } else {
        handleLogout();
      }
    } catch (err) {
      setError('Failed to verify token');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setToken(data.token);
        setTokenVersion(data.tokenVersion);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        setLoginForm({ username: '', password: '' });
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setTokenVersion(null);
    setNeedsMigration(false);
    localStorage.removeItem('token');
  };

  const handleRefreshToken = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/refresh`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setToken(data.token);
        setTokenVersion(data.tokenVersion);
        localStorage.setItem('token', data.token);
        await checkTokenStatus();
      }
    } catch (err) {
      setError('Failed to refresh token');
    } finally {
      setLoading(false);
    }
  };

  const discoverVulnerability = async () => {
    try {
      await fetch(`${API_URL}/api/admin/discover-vulnerability`, { method: 'POST' });
      await fetchTokenState();
      await checkTokenStatus();
    } catch (err) {
      setError('Failed to discover vulnerability');
    }
  };

  const upgradeTokenVersion = async () => {
    try {
      await fetch(`${API_URL}/api/admin/upgrade-token-version`, { method: 'POST' });
      await fetchTokenState();
    } catch (err) {
      setError('Failed to upgrade token version');
    }
  };

  const resetDemo = async () => {
    try {
      await fetch(`${API_URL}/api/admin/reset-demo`, { method: 'POST' });
      await fetchTokenState();
      handleLogout();
    } catch (err) {
      setError('Failed to reset demo');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">🔐 Authentication Token Recovery Demo</h1>
        
        {/* Token State Display */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">System Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Current Token Version</p>
              <p className="text-2xl font-bold">v{tokenState?.currentVersion}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Vulnerability Status</p>
              <p className={`text-2xl font-bold ${showVulnerability ? 'text-red-600' : 'text-green-600'}`}>
                {showVulnerability ? '⚠️ Vulnerable' : '✅ Secure'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Migrated Users</p>
              <p className="text-2xl font-bold">{tokenState?.migratedTokens?.length || 0}</p>
            </div>
          </div>
        </div>

        {/* Admin Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Admin Controls</h2>
          <div className="flex gap-4 flex-wrap">
            {!showVulnerability && (
              <button
                onClick={discoverVulnerability}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                🔍 Discover Vulnerability
              </button>
            )}
            {showVulnerability && tokenState?.currentVersion === 1 && (
              <button
                onClick={upgradeTokenVersion}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                ⬆️ Upgrade Token Version
              </button>
            )}
            <button
              onClick={resetDemo}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              🔄 Reset Demo
            </button>
          </div>
        </div>

        {/* User Authentication */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Login Form */}
          {!user && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Login</h2>
              <form onSubmit={handleLogin}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Username</label>
                  <input
                    type="text"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="alice, bob, or charlie"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Password</label>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="password123, password456, or password789"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
              {error && <p className="mt-4 text-red-600">{error}</p>}
            </div>
          )}

          {/* User Dashboard */}
          {user && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">User Dashboard</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Logged in as</p>
                  <p className="text-lg font-semibold">{user.username} ({user.role})</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Token Version</p>
                  <p className={`text-lg font-semibold ${needsMigration ? 'text-red-600' : 'text-green-600'}`}>
                    v{tokenVersion} {needsMigration && '(⚠️ Needs Migration)'}
                  </p>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={handleRefreshToken}
                    disabled={loading}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
                  >
                    🔄 Refresh Token
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    🚪 Logout
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Recovery Status */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Recovery Status</h2>
            {showVulnerability ? (
              <div className="space-y-4">
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h3 className="font-semibold text-red-800 mb-2">⚠️ Vulnerability Detected</h3>
                  <p className="text-sm text-red-700">
                    Token version 1 has a security vulnerability. Users will be migrated to version 2 seamlessly.
                  </p>
                </div>
                {tokenState?.recoveryStartTime && (
                  <div>
                    <p className="text-sm text-gray-600">Recovery Started</p>
                    <p className="font-semibold">{new Date(tokenState.recoveryStartTime).toLocaleString()}</p>
                  </div>
                )}
                {tokenState?.migratedTokens?.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600">Successfully Migrated Users</p>
                    <p className="font-semibold">{tokenState.migratedTokens.join(', ')}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">✅ System Secure</h3>
                <p className="text-sm text-green-700">
                  All tokens are using the secure version. Click "Discover Vulnerability" to simulate a security issue.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}