const express = require('express')
const { userRegisterController } = require('../controllers/auth.controller')
const {userLoginController} = require('../controllers/auth.controller')
const { createAccountController } = require('../controllers/account.controller')
const router = express.Router()

router.post('/register' , userRegisterController)
router.post('/login' , userLoginController)
router.post('/accounts',createAccountController)
module.exports = router
