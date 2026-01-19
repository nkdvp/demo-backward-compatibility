import React, { useState } from 'react';
import './App.css';

export default function ApiVersioningDemo() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [version, setVersion] = useState('');
  const [rawResponse, setRawResponse] = useState(null);

  const fetchUsers = async (apiVersion) => {
    setLoading(true);
    setError('');
    setVersion(apiVersion);
    
    try {
      const response = await fetch(`http://localhost:3001/api/${apiVersion}/users`);
      const data = await response.json();
      
      // Store raw response to show structure
      setRawResponse(data);
      
      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        throw new Error(`Breaking change detected! Expected array but got object with keys: ${Object.keys(data).join(', ')}`);
      }
    } catch (err) {
      setError(err.message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="content-wrapper">
        <div className="card">
          <h1 className="title">API Versioning Demo</h1>
          <p className="subtitle">
            Demonstrating backward compatibility vs breaking changes
          </p>

          <div className="button-group">
            <button onClick={() => fetchUsers('v1')} className="btn btn-v1">
              Version 1 (Original)
            </button>
            <button onClick={() => fetchUsers('v2')} className="btn btn-v2">
              Version 2 (Pagination)
            </button>
            <button onClick={() => fetchUsers('v3')} className="btn btn-v3">
              Version 3 (Breaking)
            </button>
          </div>

          <div className="info-box">
            <h3 className="info-title">How it works:</h3>
            <ul className="info-list">
              <li>• <strong>V1:</strong> Returns all users as array (no pagination)</li>
              <li>• <strong>V2:</strong> Returns array but supports ?page=1&limit=5 query params (backward compatible ✓)</li>
              <li>• <strong>V3:</strong> Wraps response in object with 'data' property (breaking change ✗)</li>
            </ul>
          </div>

          {loading && (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          )}

          {error && (
            <div className="error-box">
              <div className="error-content">
                <svg className="error-icon" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
                </svg>
                <div className="error-text">
                  <h3 className="error-title">Error with API {version}</h3>
                  <p className="error-message">{error}</p>
                </div>
              </div>
            </div>
          )}

          {rawResponse && (
            <div className="response-box">
              <h3 className="response-title">
                📡 Raw API Response Structure ({version}):
              </h3>
              <pre className="response-code">
                {JSON.stringify(rawResponse, null, 2)}
              </pre>
              <div className="response-note">
                {version === 'v1' && '✅ Returns array directly - all 10 users'}
                {version === 'v2' && '✅ Returns array directly - still backward compatible (supports pagination params)'}
                {version === 'v3' && '❌ Returns object with "data" and "pagination" - BREAKING CHANGE!'}
              </div>
            </div>
          )}

          {users.length > 0 && (
            <div>
              <h2 className="users-title">
                Users from API {version}: ({users.length} users)
              </h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="td-id">{user.id}</td>
                        <td className="td-name">{user.name}</td>
                        <td className="td-email">{user.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}