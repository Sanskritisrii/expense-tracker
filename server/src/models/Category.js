const mongoose = require("mongoose");

// Collection: categories (fills the two dropdowns)
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  subCategories: { type: [String], default: [] },
});

module.exports = mongoose.model("Category", categorySchema);
