const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

// GET /api/transactions - Récupérer toutes les transactions
router.get('/', transactionController.getAllTransactions);

// GET /api/transactions/:hash - Récupérer une transaction par son hash
router.get('/:hash', transactionController.getTransactionByHash);

// POST /api/transactions - Créer une nouvelle transaction
router.post('/', transactionController.createTransaction);

module.exports = router;