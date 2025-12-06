import React from 'react';
import './TransactionHistory.css';

const TransactionHistory = ({ transactions }) => {
  const formatAddress = (address) => {
    if (!address) return 'N/A';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(parseFloat(amount) / 1e18);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('fr-FR');
  };

  return (
    <div className="transaction-history">
      <h2>📋 Historique des Transactions</h2>
      
      {transactions.length === 0 ? (
        <div className="no-transactions">
          Aucune transaction pour le moment
        </div>
      ) : (
        <div className="transactions-list">
          {transactions.map((tx) => (
            <div key={tx.id || tx.transactionHash} className="transaction-item">
              <div className="tx-type">
                <span className={`type-badge ${tx.type}`}>
                  {tx.type === 'mint' ? '🪙 MINT' : '🔥 BURN'}
                </span>
              </div>
              
              <div className="tx-details">
                <div className="tx-amount">
                  {formatAmount(tx.amount)} MTK
                </div>
                
                <div className="tx-addresses">
                  {tx.type === 'mint' ? (
                    <span>→ {formatAddress(tx.toAddress)}</span>
                  ) : (
                    <span>← {formatAddress(tx.fromAddress)}</span>
                  )}
                </div>
                
                {tx.reason && (
                  <div className="tx-reason">
                    {tx.reason}
                  </div>
                )}
              </div>
              
              <div className="tx-meta">
                <div className="tx-hash">
                  {formatAddress(tx.transactionHash)}
                </div>
                <div className="tx-date">
                  {formatDate(tx.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;