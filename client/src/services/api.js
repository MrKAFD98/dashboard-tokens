const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.isBackendAvailable = false;
    this.checkBackendAvailability();
  }

  async checkBackendAvailability() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      if (response.ok) {
        this.isBackendAvailable = true;
        console.log('✅ Backend disponible');
      } else {
        this.isBackendAvailable = false;
        console.log('❌ Backend non disponible');
      }
    } catch (error) {
      this.isBackendAvailable = false;
      console.log('❌ Backend non accessible, utilisation du mode local');
    }
  }

  async request(endpoint, options = {}) {
    // Si le backend n'est pas disponible, utiliser le mode local
    if (!this.isBackendAvailable) {
      console.log(`🔸 Mode local: ${endpoint}`);
      return this.mockResponse(endpoint, options);
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`❌ API Error (${endpoint}):`, error.message);
      // Fallback vers le mode mock
      return this.mockResponse(endpoint, options);
    }
  }

  // Réponses mockées pour le mode local
  mockResponse(endpoint, options) {
    const mockData = {
      '/health': {
        status: 'OK',
        message: 'API en mode local',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      },
      '/stats': {
        totalSupply: '1000000000000000000000000',
        totalMinted: '1000000000000000000000000',
        totalBurned: '0',
        mintCount: 1,
        burnCount: 0
      },
      '/transactions': {
        transactions: [
          {
            id: 1,
            transactionHash: '0x1234567890abcdef1234567890abcdef12345678',
            type: 'mint',
            toAddress: '0x742d35Cc6634C0532925a3b8D',
            amount: '1000000000000000000000000',
            reason: 'Initial supply',
            blockNumber: 1234567,
            createdAt: new Date().toISOString()
          }
        ],
        pagination: {
          totalItems: 1,
          itemsPerPage: 10
        }
      }
    };

    // Pour les requêtes POST, simuler une création réussie
    if (options.method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      return {
        id: Date.now(),
        ...body,
        createdAt: new Date().toISOString(),
        status: 'confirmed'
      };
    }

    return mockData[endpoint] || { message: 'Endpoint non disponible en mode local' };
  }

  // Health check
  async getHealth() {
    return this.request('/health');
  }

  // Transactions
  async getTransactions(page = 1, limit = 10, type = null) {
    const params = new URLSearchParams({ page, limit });
    if (type) params.append('type', type);
    
    return this.request(`/transactions?${params}`);
  }

  async createTransaction(transactionData) {
    return this.request('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData),
    });
  }

  // Statistics
  async getStats() {
    return this.request('/stats');
  }
}

export default new ApiService();