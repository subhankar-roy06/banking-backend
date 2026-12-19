const express = require('express')
const authMiddleware = require('../middleware/auth.middleware')
const transactionController = require('../controllers/transaction.controller')

const transactionRoutes = express.Router()

/*
-POST /api/transactions/
-create transaction
*/
transactionRoutes.post('/', authMiddleware.authMiddleware, transactionController.createTransaction)

/*
-POST /api/transactions/system/initial-funds
-create initial funds transaction
*/
transactionRoutes.post('/system/initial-funds', authMiddleware.authSystemUserMiddleware, transactionController.createinitialFundsTransaction)



module.exports = transactionRoutes
