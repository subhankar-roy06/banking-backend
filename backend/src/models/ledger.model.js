const mongoose = require('mongoose')

const ledgerSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: [true, "ledger must be assicated with and account"],
    index: true,
    immutable:true
  },
  amount: {
    type:Number,
    required: [true, "amount is required for ledger to entry"],
    immutable:true
  },
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "transaction",
    required: [true, "ledger must be associated with a transaction"],
    index: true,
    immutable:true
  },
  type: {
    type: String,
    enum: {
      values: ["CREDIT", "DEBIT"],
      message:"type can be either CREDITED or DEBITED"
    },
    required: [true, "Ledger type is required"],
    immutable:true
  }
})

async function preventLedgerModification() {
  throw new Error("Ledger entries cannot be modified or deleted");
}

ledgerSchema.pre('findOneAndUpdate', preventLedgerModification);
ledgerSchema.pre('UpdateOne', preventLedgerModification);
ledgerSchema.pre('DeleteOne', preventLedgerModification);
ledgerSchema.pre('remove', preventLedgerModification);
ledgerSchema.pre('DeleteMany', preventLedgerModification);
ledgerSchema.pre('UpdateMany', preventLedgerModification);
ledgerSchema.pre('findOneAndDelete', preventLedgerModification);
ledgerSchema.pre('findOneAndReplace', preventLedgerModification);


const ledgerModel = mongoose.model('ledger', ledgerSchema)

module.exports = ledgerModel;
