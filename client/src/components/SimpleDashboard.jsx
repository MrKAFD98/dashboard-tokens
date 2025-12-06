import React from 'react';
import './Dashboard.css';

const SimpleDashboard = () => {
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>🏠 Dashboard Token ERC-20 (Test)</h1>
        <div className="wallet-info">
          <span>👤 Mode Test</span>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="stats-panel">
          <h2>📊 Statistiques du Token</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Supply</h3>
              <div className="stat-value">1,000,000</div>
            </div>
            <div className="stat-card">
              <h3>Total Minted</h3>
              <div className="stat-value mint-color">1,000,000</div>
            </div>
            <div className="stat-card">
              <h3>Total Burned</h3>
              <div className="stat-value burn-color">0</div>
            </div>
          </div>
        </div>

        <div className="actions-row">
          <div className="action-card">
            <h3>🪙 Mint Tokens</h3>
            <p>Fonctionnalité à venir...</p>
          </div>
          <div className="action-card">
            <h3>🔥 Burn Tokens</h3>
            <p>Fonctionnalité à venir...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleDashboard;