import React, { useState, useEffect } from 'react';
import { useMetaMask } from '../hooks/useMetaMask';
import ApiService from '../services/api';
import BlockchainService from '../services/blockchain';
import { weiToTokens, formatNumber, calculateUpdatedStats } from '../utils/formatters';
import './Dashboard.css';

const Dashboard = () => {
  const { account } = useMetaMask();
  const [stats, setStats] = useState({
    totalSupply: '1000000000000000000000000',
    totalMinted: '1000000000000000000000000',
    totalBurned: '0',
    mintCount: 1,
    burnCount: 0
  });

  const [transactions, setTransactions] = useState([]);
  const [blockchainStatus, setBlockchainStatus] = useState('demo');

  useEffect(() => {
    if (account) initializeApp();
  }, [account]);

  const initializeApp = async () => {
    try {
      const blockchainResult = await BlockchainService.initialize();
      setBlockchainStatus(blockchainResult.isContractAvailable ? 'connected' : 'demo');

      try {
        const [statsData, transactionsData] = await Promise.all([
          ApiService.getStats(),
          ApiService.getTransactions(1, 10)
        ]);

        if (statsData && !statsData.message) setStats(statsData);
        if (transactionsData?.transactions) setTransactions(transactionsData.transactions);

      } catch {
        console.log('Backend non disponible, utilisation des données locales');
      }

    } catch (error) {
      console.error('Erreur initialisation:', error);
      setBlockchainStatus('demo');
    }
  };

  const handleTransactionComplete = async (transactionData) => {
    try {
      // Mise à jour stats
      setStats(prev => calculateUpdatedStats(prev, transactionData));

      // Ajout historique local
      const newTx = {
        id: Date.now(),
        transactionHash: `0x${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`,
        type: transactionData.type,
        amount: (parseFloat(transactionData.amount) * 1e18).toString(),
        reason: transactionData.reason,
        blockNumber: Math.floor(Math.random() * 1000000),
        createdAt: new Date().toISOString(),
        ...(transactionData.type === 'mint'
          ? { toAddress: account }
          : { fromAddress: account }
        )
      };

      setTransactions(prev => [newTx, ...prev.slice(0, 9)]);

      // Tentative d’enregistrement backend
      try {
        await ApiService.getStats();
      } catch {
        console.log('Backend non disponible');
      }

    } catch (error) {
      console.error('Erreur MAJ stats:', error);
    }
  };

  if (!account) {
    return (
      <div className="dashboard-container">
        <div className="not-connected">
          <div className="connection-illustration">🔗</div>
          <h2>Connectez-vous avec MetaMask</h2>
          <p>Veuillez connecter votre wallet pour accéder au Dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">

      {/* HEADER */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🏠 Dashboard Token ERC-20</h1>

          <div className="wallet-info">
            <div className="wallet-address">
              👤 {account.slice(0, 8)}...{account.slice(-6)}
            </div>
            {blockchainStatus === 'demo' && <div className="demo-tag">Mode Démo</div>}
          </div>
        </div>
      </div>

      {blockchainStatus === 'demo' && (
        <div className="demo-banner">
          <div className="demo-icon">🔸</div>
          <strong>Mode Démo :</strong> Transactions simulées
        </div>
      )}

      <div className="dashboard-content">

        {/* STATS */}
        <div className="stats-section">
          <h2 className="section-title">📊 Statistiques du Token</h2>

          <div className="stats-grid">
            <StatCard icon="💰" label="Total Supply" value={formatNumber(weiToTokens(stats.totalSupply)) + " MTK"} type="primary" />
            <StatCard icon="🪙" label="Total Minted" value={formatNumber(weiToTokens(stats.totalMinted)) + " MTK"} type="success" />
            <StatCard icon="🔥" label="Total Burned" value={formatNumber(weiToTokens(stats.totalBurned)) + " MTK"} type="danger" />
            <StatCard icon="📈" label="Opérations Mint" value={stats.mintCount} type="info" />
            <StatCard icon="📉" label="Opérations Burn" value={stats.burnCount} type="warning" />
          </div>
        </div>

        {/* ACTIONS */}
        <div className="actions-section">
          <h2 className="section-title">🚀 Actions</h2>

          <div className="actions-grid">
            <ActionCard
              title="Mint Tokens"
              icon="🪙"
              color="mint-card"
              child={<TokenMintForm onTransactionComplete={handleTransactionComplete} disabled={blockchainStatus === 'loading'} />}
            />

            <ActionCard
              title="Burn Tokens"
              icon="🔥"
              color="burn-card"
              child={<TokenBurnForm onTransactionComplete={handleTransactionComplete} disabled={blockchainStatus === 'loading'} />}
            />
          </div>
        </div>

        {/* HISTORIQUE */}
        <div className="history-section">
          <h2 className="section-title">📋 Historique des Transactions</h2>
          <TransactionHistory transactions={transactions} />
        </div>

      </div>
    </div>
  );
};

/* ---------- COMPONENTS ---------- */

const StatCard = ({ icon, label, value, type }) => (
  <div className={`stat-card ${type}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  </div>
);

const ActionCard = ({ title, icon, color, child }) => (
  <div className={`action-card ${color}`}>
    <div className="card-header">
      <div className="card-icon">{icon}</div>
      <h3>{title}</h3>
    </div>
    <div className="card-content">{child}</div>
  </div>
);

/* ---------- TOKEN FORMS ---------- */

const TokenMintForm = ({ onTransactionComplete, disabled }) => {
  const { account } = useMetaMask();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [isProcessing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return alert('Montant invalide');

    setProcessing(true);

    try {
      const amountWei = (parseFloat(amount) * 1e18).toString();

      const tx = await BlockchainService.mintTokens(
        account,
        amountWei,
        reason || 'Mint via dashboard'
      );

      onTransactionComplete({
        type: 'mint',
        amount,
        reason: reason || 'Mint via dashboard'
      });

      try {
        await ApiService.createTransaction({
          transactionHash: tx.transactionHash,
          type: 'mint',
          toAddress: account,
          amount: amountWei,
          reason,
          blockNumber: tx.blockNumber
        });
      } catch {}

      setAmount('');
      setReason('');
      alert(`✅ ${amount} MTK minted !`);

    } catch (error) {
      alert(`❌ Erreur: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="token-form">
      <Input label="Montant à mint (MTK)" value={amount} setValue={setAmount} disabled={isProcessing || disabled} />
      <Input label="Raison (optionnel)" value={reason} setValue={setReason} disabled={isProcessing || disabled} />

      <button type="submit" className="btn btn-mint" disabled={isProcessing || disabled || !amount}>
        {isProcessing ? "Mint en cours..." : "🪙 Mint Tokens"}
      </button>
    </form>
  );
};



const TokenBurnForm = ({ onTransactionComplete, disabled }) => {
  const { account } = useMetaMask();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [isProcessing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return alert('Montant invalide');

    setProcessing(true);

    try {
      const amountWei = (parseFloat(amount) * 1e18).toString();

      const tx = await BlockchainService.burnTokens(
        amountWei,
        reason || 'Burn via dashboard'
      );

      onTransactionComplete({
        type: 'burn',
        amount,
        reason: reason || 'Burn via dashboard'
      });

      try {
        await ApiService.createTransaction({
          transactionHash: tx.transactionHash,
          type: 'burn',
          fromAddress: account,
          amount: amountWei,
          reason,
          blockNumber: tx.blockNumber
        });
      } catch {}

      setAmount('');
      setReason('');
      alert(`🔥 ${amount} MTK burned !`);

    } catch (error) {
      alert(`❌ Erreur: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="token-form">
      <Input label="Montant à burn (MTK)" value={amount} setValue={setAmount} disabled={isProcessing || disabled} />
      <Input label="Raison (optionnel)" value={reason} setValue={setReason} disabled={isProcessing || disabled} />

      <button type="submit" className="btn btn-burn" disabled={isProcessing || disabled || !amount}>
        {isProcessing ? "Burn en cours..." : "🔥 Burn Tokens"}
      </button>
    </form>
  );
};

const Input = ({ label, value, setValue, disabled }) => (
  <div className="form-group">
    <label>{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      disabled={disabled}
      required
    />
  </div>
);

/* ---------- TRANSACTION HISTORY ---------- */

const TransactionHistory = ({ transactions }) => {
  if (!transactions.length) {
    return (
      <div className="empty-history">
        <div className="empty-icon">📝</div>
        <p>Aucune transaction pour le moment</p>
      </div>
    );
  }

  return (
    <div className="transactions-list">
      {transactions.map((tx, index) => (
        <div key={tx.id || index} className="transaction-item">

          <div className={`tx-type ${tx.type}`}>
            {tx.type === 'mint' ? '🪙 MINT' : '🔥 BURN'}
          </div>

          <div className="tx-details">
            <div className="tx-amount">{formatNumber(weiToTokens(tx.amount))} MTK</div>
            <div className="tx-address">
              {tx.type === 'mint'
                ? `→ ${tx.toAddress?.slice(0, 10)}...`
                : `← ${tx.fromAddress?.slice(0, 10)}...`}
            </div>
            {tx.reason && <div className="tx-reason">{tx.reason}</div>}
          </div>

          <div className="tx-hash">{tx.transactionHash?.slice(0, 10)}...</div>

        </div>
      ))}
    </div>
  );
};

export default Dashboard;
