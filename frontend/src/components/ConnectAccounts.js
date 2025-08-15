import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ConnectAccounts = () => {
  const [connectedAccounts, setConnectedAccounts] = useState([]);
  const [isConnecting, setIsConnecting] = useState({});
  const navigate = useNavigate();

  const platforms = [
    {
      id: 'twitter',
      name: 'Twitter',
      icon: '🐦',
      color: '#1da1f2',
      description: 'Connect your Twitter account to track tweets and engagement'
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: '📷',
      color: '#e4405f',
      description: 'Connect your Instagram account to track posts and stories'
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: '📘',
      color: '#1877f2',
      description: 'Connect your Facebook page to track posts and interactions'
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: '🎵',
      color: '#fe2c55',
      description: 'Connect your TikTok account to track videos and engagement'
    }
  ];

  useEffect(() => {
    // Load connected accounts from localStorage
    const saved = localStorage.getItem('connectedAccounts');
    if (saved) {
      setConnectedAccounts(JSON.parse(saved));
    }
  }, []);

  const handleConnect = async (platformId) => {
    setIsConnecting(prev => ({ ...prev, [platformId]: true }));
    
    try {
      // Simulate OAuth flow
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newConnection = {
        id: platformId,
        name: platforms.find(p => p.id === platformId).name,
        username: `@demo_${platformId}`,
        connectedAt: new Date().toISOString(),
        isActive: true
      };
      
      const updated = [...connectedAccounts, newConnection];
      setConnectedAccounts(updated);
      localStorage.setItem('connectedAccounts', JSON.stringify(updated));
      
    } catch (error) {
      console.error('Connection failed:', error);
    } finally {
      setIsConnecting(prev => ({ ...prev, [platformId]: false }));
    }
  };

  const handleDisconnect = (platformId) => {
    const updated = connectedAccounts.filter(acc => acc.id !== platformId);
    setConnectedAccounts(updated);
    localStorage.setItem('connectedAccounts', JSON.stringify(updated));
  };

  const isConnected = (platformId) => {
    return connectedAccounts.some(acc => acc.id === platformId);
  };

  return (
    <div className="connect-accounts">
      <div className="connect-header">
        <button 
          className="back-btn"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>
        <h1>Connect Your Social Media Accounts</h1>
        <p>Connect your social media accounts to start tracking your analytics</p>
      </div>

      <div className="platforms-grid">
        {platforms.map(platform => {
          const connected = isConnected(platform.id);
          const connecting = isConnecting[platform.id];
          
          return (
            <div key={platform.id} className="platform-card">
              <div className="platform-header">
                <span 
                  className="platform-icon" 
                  style={{ color: platform.color }}
                >
                  {platform.icon}
                </span>
                <h3>{platform.name}</h3>
                <div className={`status ${connected ? 'connected' : 'disconnected'}`}>
                  {connected ? 'Connected' : 'Not Connected'}
                </div>
              </div>
              
              <p className="platform-description">{platform.description}</p>
              
              {connected && (
                <div className="connected-info">
                  <p className="username">
                    {connectedAccounts.find(acc => acc.id === platform.id)?.username}
                  </p>
                  <p className="connected-date">
                    Connected on {new Date(connectedAccounts.find(acc => acc.id === platform.id)?.connectedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              <div className="platform-actions">
                {connected ? (
                  <button 
                    className="disconnect-btn"
                    onClick={() => handleDisconnect(platform.id)}
                  >
                    Disconnect
                  </button>
                ) : (
                  <button 
                    className="connect-btn"
                    onClick={() => handleConnect(platform.id)}
                    disabled={connecting}
                    style={{ backgroundColor: platform.color }}
                  >
                    {connecting ? 'Connecting...' : `Connect ${platform.name}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="connect-footer">
        <div className="summary">
          <h3>Connection Summary</h3>
          <p>{connectedAccounts.length} of {platforms.length} platforms connected</p>
          
          {connectedAccounts.length > 0 && (
            <div className="connected-list">
              <h4>Connected Accounts:</h4>
              <ul>
                {connectedAccounts.map(account => (
                  <li key={account.id}>
                    {account.name} ({account.username})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConnectAccounts;