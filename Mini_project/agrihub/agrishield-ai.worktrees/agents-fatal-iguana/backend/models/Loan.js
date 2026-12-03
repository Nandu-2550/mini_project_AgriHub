const mongoose = require("mongoose");

const LoanSchema = new mongoose.Schema({
  providerName: { type: String, required: true },
  interestRate: { type: String, required: true },
  guidelinesLink: { type: String, required: true },
});

module.exports = mongoose.model("Loan", LoanSchema);
