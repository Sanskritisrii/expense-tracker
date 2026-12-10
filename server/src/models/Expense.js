const mongoose = require("mongoose");

// One line inside an expense, stored together with it
const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0.01 },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);

// Collection: expenses
const expenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    date: { type: Date, required: true },
    paymentMode: { type: String, required: true },
    categories: { type: [String], default: [] },
    subCategories: { type: [String], default: [] },
    items: { type: [itemSchema], default: [] },
  },
  { timestamps: true }
);

// Listing a user's expenses, newest first
expenseSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
