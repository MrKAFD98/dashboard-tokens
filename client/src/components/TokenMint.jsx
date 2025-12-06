import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useMetaMask } from '../hooks/useMetaMask';
import BlockchainService from '../services/blockchain';
import ApiService from '../services/api';
import './TokenActions.css';

const TokenMint = ({ onTransactionComplete, disabled }) => {
  const { account } = useMetaMask();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleMint = async (e) => {
    e.preventDefault();
    
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert('Veuillez entrer un montant valide');
      return;
    }

    setLoading(true);

    try {
      // Convertir le montant en wei (18 décimales)
      const amountInWei = ethers.parseUnits(amount, 18);

      // Exécuter le mint sur la blockchain
      const txResult = await BlockchainService.mintTokens(
        account,
        amountInWei.toString(),
        reason || 'Mint via dashboard'
      );

      // Enregistrer la transaction dans la base de données
      await ApiService.createTransaction({
        transactionHash: txResult.transactionHash,
        type: 'mint',
        toAddress: account,
        amount: amountInWei.toString(),
        reason: reason || 'Mint via dashboard',
        blockNumber: txResult.blockNumber,
      });

      // Réinitialiser le formulaire
      setAmount('');
      setReason('');

      // Notifier le parent
      onTransactionComplete();

      alert('✅ Tokens minted avec succès!');

    } catch (error) {
      console.error('Erreur lors du mint:', error);
      alert(`❌ Erreur: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="action-card">
      <h3>🪙 Mint Tokens</h3>
      <form onSubmit={handleMint}>
        <div className="form-group">
          <label>Montant:</label>
          <input
            type="number"
            step="0.001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Ex: 1000"
            disabled={loading || disabled}
          />
        </div>
        
        <div className="form-group">
          <label>Raison (optionnel):</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex: Récompense communauté"
            disabled={loading || disabled}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading || disabled || !amount}
          className="mint-button"
        >
          {loading ? 'Minting...' : 'Mint Tokens'}
        </button>
      </form>
    </div>
  );
};

export default TokenMint;