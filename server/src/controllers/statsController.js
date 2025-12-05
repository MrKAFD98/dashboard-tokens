const { TokenStats, Transaction } = require('../models');

const statsController = {
  // Récupérer les statistiques globales
  getTokenStats: async (req, res) => {
    try {
      let stats = await TokenStats.findOne();
      
      if (!stats) {
        // Créer des statistiques par défaut si elles n'existent pas
        stats = await TokenStats.create({
          totalSupply: 0,
          totalMinted: 0,
          totalBurned: 0,
          mintCount: 0,
          burnCount: 0,
        });
      }

      // Récupérer les dernières transactions
      const recentTransactions = await Transaction.findAll({
        order: [['timestamp', 'DESC']],
        limit: 5,
      });

      res.json({
        ...stats.toJSON(),
        recentTransactions,
      });
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des statistiques:', error);
      res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },

  // Récupérer les données pour les graphiques
  getChartData: async (req, res) => {
    try {
      const { period = '7d' } = req.query; // 7d, 30d, 90d
      
      let days;
      switch (period) {
        case '7d': days = 7; break;
        case '30d': days = 30; break;
        case '90d': days = 90; break;
        default: days = 7;
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const transactions = await Transaction.findAll({
        where: {
          timestamp: {
            [Op.gte]: startDate,
          },
        },
        order: [['timestamp', 'ASC']],
      });

      // Préparer les données pour les graphiques
      const chartData = prepareChartData(transactions, days);

      res.json(chartData);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des données graphiques:', error);
      res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },
};

// Fonction utilitaire pour préparer les données des graphiques
function prepareChartData(transactions, days) {
  // Implémentation simplifiée - à compléter
  return {
    supplyOverTime: [],
    mintBurnComparison: [],
    dailyVolume: [],
  };
}

module.exports = statsController;