const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { syncModels, Transaction } = require('./models');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Données mockées temporaires
const mockTransactions = [
  {
    id: 1,
    transactionHash: '0x1234567890abcdef',
    type: 'mint',
    fromAddress: null,
    toAddress: '0x742d35Cc6634C0532925a3b8D',
    amount: '1000000',
    reason: 'Initial supply',
    blockNumber: 1234567,
    createdAt: new Date()
  }
];

const mockStats = {
  totalSupply: '1000000',
  totalMinted: '1000000',
  totalBurned: '0',
  mintCount: 1,
  burnCount: 0
};

// Routes
app.get('/api/health', async (req, res) => {
  const dbStatus = await require('./config/database').testConnection();
  
  res.json({ 
    status: 'OK', 
    message: 'Token Dashboard API is running',
    database: dbStatus ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// GET /api/transactions
app.get('/api/transactions', async (req, res) => {
  try {
    const { sequelize } = require('./models');
    
    // Essayer d'utiliser la base de données réelle
    const transactions = await Transaction.findAll({
      order: [['createdAt', 'DESC']],
      limit: 50
    }).catch(() => mockTransactions); // Fallback sur les mock data

    res.json({
      transactions,
      pagination: {
        totalItems: transactions.length,
        itemsPerPage: transactions.length
      }
    });
  } catch (error) {
    res.json({
      transactions: mockTransactions,
      pagination: {
        totalItems: mockTransactions.length,
        itemsPerPage: mockTransactions.length
      }
    });
  }
});

// POST /api/transactions
app.post('/api/transactions', async (req, res) => {
  try {
    const transactionData = req.body;
    
    // Essayer de sauvegarder en base
    const transaction = await Transaction.create(transactionData)
      .catch(() => {
        // Fallback: ajouter aux mock data
        const newTransaction = {
          ...transactionData,
          id: mockTransactions.length + 1,
          createdAt: new Date()
        };
        mockTransactions.unshift(newTransaction);
        return newTransaction;
      });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de la transaction' });
  }
});

// GET /api/stats
app.get('/api/stats', async (req, res) => {
  try {
    // Pour l'instant, retourner les stats mockées
    // Plus tard, nous calculerons ça à partir de la base de données
    res.json(mockStats);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

// Initialisation
const initializeApp = async () => {
  try {
    // Synchroniser les modèles (ne crash pas si la DB n'est pas disponible)
    await syncModels();
    
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Serveur backend démarré sur le port ${PORT}`);
      console.log(`📊 Environnement: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Erreur lors du démarrage:', error);
    process.exit(1);
  }
};

initializeApp();

module.exports = app;