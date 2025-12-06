// client/src/hooks/useMetaMask.ts
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface MetaMaskState {
  account: string | null;
  chainId: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  provider: ethers.BrowserProvider | null;
  isConnecting: boolean;
  error: string | null;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const useMetaMask = (): MetaMaskState => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('🔍 useMetaMask: Checking for MetaMask...');
    
    if (!window.ethereum) {
      console.error('❌ MetaMask n\'est pas installé !');
      setError('MetaMask n\'est pas installé');
      return;
    }

    console.log('✅ MetaMask détecté');
    const newProvider = new ethers.BrowserProvider(window.ethereum);
    setProvider(newProvider);

    // Vérifier le compte connecté au démarrage
    checkConnectedAccount(newProvider);

    // Écouteurs d'événements
    const handleAccountsChanged = (accounts: string[]) => {
      console.log('🔄 Accounts changed:', accounts);
      setAccount(accounts[0] || null);
      setError(null);
    };

    const handleChainChanged = (newChainId: string) => {
      console.log('🔄 Chain changed:', newChainId);
      setChainId(newChainId);
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Nettoyage
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const checkConnectedAccount = async (prov: ethers.BrowserProvider) => {
    try {
      console.log('🔍 Vérification du compte connecté...');
      const accounts = await prov.send('eth_accounts', []);
      console.log('📝 Comptes trouvés:', accounts);
      
      if (accounts.length > 0) {
        setAccount(accounts[0]);
      }
      
      const network = await prov.getNetwork();
      console.log('🌐 Réseau détecté:', network);
      setChainId(network.chainId.toString());
    } catch (error) {
      console.error('❌ Erreur lors de la vérification du compte connecté:', error);
      setError('Erreur de connexion au réseau');
    }
  };

  const connect = async (): Promise<void> => {
    console.log('🚀 Tentative de connexion...');
    
    if (!window.ethereum) {
      const errorMsg = 'Veuillez installer MetaMask !';
      console.error('❌', errorMsg);
      setError(errorMsg);
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      console.log('📞 Appel de eth_requestAccounts...');
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });
      
      console.log('✅ Comptes reçus:', accounts);
      setAccount(accounts[0]);
      
    } catch (error: any) {
      console.error('❌ Erreur de connexion à MetaMask:', error);
      
      if (error.code === 4001) {
        setError('Connexion refusée par l\'utilisateur.');
      } else {
        setError(`Erreur: ${error.message || 'Erreur inconnue'}`);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = (): void => {
    console.log('👋 Déconnexion');
    setAccount(null);
    setChainId(null);
    setProvider(null);
    setError(null);
  };

  return { account, chainId, connect, disconnect, provider, isConnecting, error };
};