// client/src/services/blockchain.js
import { ethers } from 'ethers';

class BlockchainService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.tokenContract = null;
    this.contractAddress = null;
    this.tokenAbi = null;
  }

  // Initialiser la connexion blockchain
  async initialize() {
    if (!window.ethereum) {
      throw new Error('MetaMask non installé');
    }

    try {
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      
      // Essayer de charger l'ABI et l'adresse du contrat
      try {
        const { default: tokenAbi } = await import('../contracts/token-abi.json');
        const { default: contractAddresses } = await import('../contracts/contract-address.json');
        
        this.tokenAbi = tokenAbi;
        this.contractAddress = contractAddresses.token;
        
        if (this.contractAddress && this.contractAddress !== '0x0000000000000000000000000000000000000000') {
          this.tokenContract = new ethers.Contract(
            this.contractAddress,
            this.tokenAbi,
            this.signer
          );
          console.log('✅ Contrat token initialisé:', this.contractAddress);
        } else {
          console.log('⚠️  Adresse de contrat non configurée');
        }
      } catch (error) {
        console.log('⚠️  Fichiers de contrat non trouvés, mode démo activé');
      }

      return {
        provider: this.provider,
        signer: this.signer,
        tokenContract: this.tokenContract,
        isContractAvailable: !!this.tokenContract,
      };
    } catch (error) {
      console.error('❌ Erreur initialisation blockchain:', error);
      throw error;
    }
  }

  // Mint des tokens (mode démo si pas de contrat)
  async mintTokens(toAddress, amount, reason = '') {
    if (!this.tokenContract) {
      // Mode démo - simuler une transaction
      console.log('🔸 Mode démo: Simulation mint', { toAddress, amount, reason });
      
      return {
        transactionHash: `0x${Math.random().toString(16).substr(2)}demo`,
        blockNumber: Math.floor(Math.random() * 1000000),
        status: 'confirmed'
      };
    }

    const tx = await this.tokenContract.mint(toAddress, amount, reason);
    const receipt = await tx.wait();

    return {
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      status: receipt.status === 1 ? 'confirmed' : 'failed'
    };
  }

  // Burn des tokens (mode démo si pas de contrat)
  async burnTokens(amount, reason = '') {
    if (!this.tokenContract) {
      // Mode démo - simuler une transaction
      console.log('🔸 Mode démo: Simulation burn', { amount, reason });
      
      return {
        transactionHash: `0x${Math.random().toString(16).substr(2)}demo`,
        blockNumber: Math.floor(Math.random() * 1000000),
        status: 'confirmed'
      };
    }

    const tx = await this.tokenContract.burn(amount, reason);
    const receipt = await tx.wait();

    return {
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      status: receipt.status === 1 ? 'confirmed' : 'failed'
    };
  }

  // Récupérer le total supply
  async getTotalSupply() {
    if (!this.tokenContract) {
      return ethers.parseUnits('1000000', 18); // Valeur par défaut en mode démo
    }

    return await this.tokenContract.totalSupply();
  }

  // Récupérer le balance d'une adresse
  async getBalance(address) {
    if (!this.tokenContract) {
      return ethers.parseUnits('50000', 18); // Valeur par défaut en mode démo
    }

    return await this.tokenContract.balanceOf(address);
  }

  // Vérifier si le contrat est disponible
  isContractAvailable() {
    return !!this.tokenContract;
  }
}

export default new BlockchainService();