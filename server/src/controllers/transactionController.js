const { Transaction, TokenStats } = require('../models');

const transactionController = {
  // Récupérer toutes les transactions avec pagination
  getAllTransactions: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;
      const type = req.query.type; // 'mint' ou 'burn'

      const whereClause = {};
      if (type) {
        whereClause.type = type;
      }

      const { count, rows: transactions } = await Transaction.findAndCountAll({
        where: whereClause,
        order: [['timestamp', 'DESC']],
        limit,
        offset,
      });

      res.json({
        transactions,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: limit,
        },
      });
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des transactions:', error);
      res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },

  // Récupérer une transaction par son hash
  getTransactionByHash: async (req, res) => {
    try {
      const { hash } = req.params;
      const transaction = await Transaction.findOne({
        where: { transactionHash: hash },
      });

      if (!transaction) {
        return res.status(404).json({ error: 'Transaction non trouvée' });
      }

      res.json(transaction);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération de la transaction:', error);
      res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },

  // Créer une nouvelle transaction
  createTransaction: async (req, res) => {
    try {
      const transactionData = req.body;
      const transaction = await Transaction.create(transactionData);
      
      // Mettre à jour les statistiques
      await transactionController.updateTokenStats(transaction);
      
      res.status(201).json(transaction);
    } catch (error) {
      console.error('❌ Erreur lors de la création de la transaction:', error);
      res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },

  // Mettre à jour les statistiques du token
  updateTokenStats: async (transaction) => {
    try {
      const stats = await TokenStats.findOne();
      let updateData = { lastUpdated: new Date() };

      if (transaction.type === 'mint') {
        updateData.totalMinted = (parseFloat(stats?.totalMinted || 0) + parseFloat(transaction.amount)).toString();
        updateData.mintCount = (stats?.mintCount || 0) + 1;
        updateData.totalSupply = (parseFloat(stats?.totalSupply || 0) + parseFloat(transaction.amount)).toString();
      } else if (transaction.type === 'burn') {
        updateData.totalBurned = (parseFloat(stats?.totalBurned || 0) + parseFloat(transaction.amount)).toString();
        updateData.burnCount = (stats?.burnCount || 0) + 1;
        updateData.totalSupply = (parseFloat(stats?.totalSupply || 0) - parseFloat(transaction.amount)).toString();
      }

      if (stats) {
        await stats.update(updateData);
      } else {
        await TokenStats.create(updateData);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour des statistiques:', error);
    }
  },
};

module.exports = transactionController;