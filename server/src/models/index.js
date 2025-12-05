const { sequelize, testConnection } = require('../config/database');
const Transaction = require('./Transaction');

const models = {
  Transaction,
};

// Synchronisation des modèles
const syncModels = async () => {
  const connected = await testConnection();
  if (!connected) {
    console.log('⚠️  Base de données non disponible, utilisation du mode mock');
    return false;
  }

  try {
    await sequelize.sync({ force: false });
    console.log('✅ Modèles synchronisés avec la base de données.');
    return true;
  } catch (error) {
    console.error('❌ Erreur de synchronisation des modèles:', error);
    return false;
  }
};

module.exports = {
  ...models,
  sequelize,
  syncModels,
};