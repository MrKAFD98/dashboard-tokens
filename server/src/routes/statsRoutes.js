const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

// GET /api/stats - Récupérer les statistiques globales
router.get('/', statsController.getTokenStats);

// GET /api/stats/chart - Récupérer les données pour les graphiques
router.get('/chart', statsController.getChartData);

module.exports = router;