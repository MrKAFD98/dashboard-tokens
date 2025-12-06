import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useMetaMask } from '../hooks/useMetaMask';
import BlockchainService from '../services/blockchain';
import ApiService from '../services/api';
import './TokenActions.css';

const TokenBurn = ({ onTransactionComplete, disabled }) => {
  const { account } = useMetaMask();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBurn = async (e) => {
    e.preventDefault();
    
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert('Veuillez entrer un montant valide');
      return;
    }

    setLoading(true);

    try {
      // Convertir le montant en wei (18 décimales)
      const amountInWei = ethers.parseUnits(amount, 18);

      // Exécuter le burn sur la blockchain
      const txResult = await BlockchainService.burnTokens(
        amountInWei.toString(),
        reason || 'Burn via dashboard'
      );

      // Enregistrer la transaction dans la base de données
      await ApiService.createTransaction({
        transactionHash: txResult.transactionHash,
        type: 'burn',
        fromAddress: account,
        amount: amountInWei.toString(),
        reason: reason || 'Burn via dashboard',
        blockNumber: txResult.blockNumber,
      });

      // Réinitialiser le formulaire
      setAmount('');
      setReason('');

      // Notifier le parent
      onTransactionComplete();

      alert('🔥 Tokens burned avec succès!');

    } catch (error) {
      console.error('Erreur lors du burn:', error);
      alert(`❌ Erreur: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="action-card">
      <h3>🔥 Burn Tokens</h3>
      <form onSubmit={handleBurn}>
        <div className="form-group">
          <label>Montant:</label>
          <input
            type="number"
            step="0.001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Ex: 100"
            disabled={loading || disabled}
          />
        </div>
        
        <div className="form-group">
          <label>Raison (optionnel):</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex: Réduction du supply"
            disabled={loading || disabled}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading || disabled || !amount}
          className="burn-button"
        >
          {loading ? 'Burning...' : 'Burn Tokens'}
        </button>
      </form>
    </div>
  );
};

export default TokenBurn;