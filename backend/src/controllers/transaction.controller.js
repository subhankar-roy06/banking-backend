const transactionModel = require('../models/transaction.model')
const ledgerModel = require('../models/ledger.model')
const accountModel = require('../models/account.model')
const userModel = require('../models/user.model')
const emailService = require('../services/email.service')
const mongoose = require('mongoose')


async function createTransaction(req, res) {
  /*
  -1.validate request
  */
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body
  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "fromAccount,toAccount,amount,idempotencyKeys are required",
      status:"Failed"
    })
  }
  const fromUserAccount = await accountModel.findOne({
    _id: fromAccount,
  })
  const toUserAccount = await accountModel.findOne({
    _id:toAccount,
  })
  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({
      message:"Invalid fromAccount or toAccount"
    })
  }

  /*
  -2. validate idempotency Key
  */
  const isTransactionAlreadyExists = await transactionModel.findOne({
    idempotencyKey:idempotencyKey
  })
  if (isTransactionAlreadyExists) {
    if (isTransactionAlreadyExists.status === "COMPLETED") {
      return res.status(200).json({
        message: "Transaction Already Exists",
        transaction:isTransactionAlreadyExists
      })
    }
    if (isTransactionAlreadyExists.status === "PENDING") {
      return res.status(200).json({
        message:"Transaction PENDING"
      })
    }
    if (isTransactionAlreadyExists.status === "FAILED") {
      return res.status(500).json({
        message:"Transaction Failed,Please retry"
      })
    }
    if (isTransactionAlreadyExists.status  === "REVERSED") {
      return res.status(500).json({
        message:"Transaction REVERSED,Please retry"
      })
    }
  }
  /*
  -3. CHECK ACCOUNT status
  */
  if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
    return res.status(400).json({
      message:"fromAccount and toAccount both must be ACTIVE to continue the transaction"
    })
  }

  /*
  -4.Derive Sender balance from ledger
  */
  const balance = await fromUserAccount.getBalance()
  if (balance < amount) {
    return res.status(400).json({
      message:`insufficient balance . current balance is ${balance}.Requested amount is ${amount}`
    })
  }

  /**
  * 5. Create transaction (PENDING)
  */
  const session = await mongoose.startSession()
  session.startTransaction()
  const [transaction] = await transactionModel.create([{
    fromAccount,
    toAccount,
    amount,
    idempotencyKey,
    status:"PENDING"
  }], { session })


  const debitLedgerEntry = await ledgerModel.create([{
    account: fromAccount,
    amount: amount,
    transaction: transaction._id,
    type:"DEBIT"
  }],{session})


  const creditLedgerEntry = await ledgerModel.create([{
    account: toAccount,
    amount: amount,
    transaction: transaction._id,
    type:"CREDIT"
  }],{session})

  transaction.status = "COMPLETED"
  await transaction.save({ session })

  await session.commitTransaction()
  session.endSession()


  await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)
  return res.status(201).json({
    message: "Transaction completed successfully",
    transaction: transaction
  })

}

async function createinitialFundsTransaction(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body
  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message:"toAccount , amount , idempotencyKey are required"
    })
  }
  const toUserAccount = await accountModel.findOne({
    _id: toAccount,
  })
  if (!toUserAccount) {
    return res.status(401).json({
      message:"invalid Account"
    })
  }

  const fromUserAccount = await accountModel.findOne({
    user:req.user._id
  })
  if (!fromUserAccount) {
    return res.status(401).json({
      message:"systemUser account not found"
    })
  }



  const session = await mongoose.startSession()
  try {
  session.startTransaction()



    const [transaction] = await transactionModel.create([{
      fromAccount: fromUserAccount._id,
      toAccount,
      amount,
      idempotencyKey,
      status: "PENDING"
  }], { session })

  const debitLedgerEntry = await ledgerModel.create([{
      account: fromUserAccount._id,
      amount: amount,
      transaction: transaction._id,
      type: "DEBIT"
  }], { session })

  const creditLedgerEntry = await ledgerModel.create([{
      account: toAccount,
      amount: amount,
      transaction: transaction._id,
      type: "CREDIT"
  }], { session })


  transaction.status = "COMPLETED"
  await transaction.save({ session })

  await session.commitTransaction()


  await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)
  return res.status(201).json({
    message: "initial funds transaction Completed Successfully",
    transaction: transaction
  })
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction()
    }
    console.error("INITIAL FUNDS ERROR:", error)
    return res.status(500).json({ message: error.message })
  } finally {
    session.endSession()
  }


}

module.exports = {
  createTransaction,
  createinitialFundsTransaction
}
