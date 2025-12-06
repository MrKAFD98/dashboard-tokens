import React from 'react';
import './StatsPanel.css';

const StatsPanel = ({ stats }) => {
  if (!stats) return null;

  const formatNumber = (num) => {
    return new Intl.NumberFormat('fr-FR').format(parseFloat(num));
  };

  return (
    <div className="stats-panel">
      <h2>📊 Statistiques du Token</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Supply</h3>
          <div className="stat-value">{formatNumber(stats.totalSupply)}</div>
        </div>
        
        <div className="stat-card">
          <h3>Total Minted</h3>
          <div className="stat-value mint-color">{formatNumber(stats.totalMinted)}</div>
        </div>
        
        <div className="stat-card">
          <h3>Total Burned</h3>
          <div className="stat-value burn-color">{formatNumber(stats.totalBurned)}</div>
        </div>
        
        <div className="stat-card">
          <h3>Mint Operations</h3>
          <div className="stat-value">{stats.mintCount}</div>
        </div>
        
        <div className="stat-card">
          <h3>Burn Operations</h3>
          <div className="stat-value">{stats.burnCount}</div>
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;