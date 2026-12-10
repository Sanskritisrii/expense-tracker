// Fills the database with starting data.  Run:  npm run seed
// WARNING: it first empties the users, categories and expenses collections.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Category = require("../models/Category");
const Expense = require("../models/Expense");
const data = require("./seedData");

async function run() {
  const { MONGO_URI, DB_NAME = "expense_tracker" } = process.env;
  if (!MONGO_URI) throw new Error("MONGO_URI is missing. Copy .env.example to .env first.");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Expense.deleteMany({})]);

  await Category.insertMany(data.categories);
  const user = await User.create({
    username: data.user.username,
    passwordHash: await bcrypt.hash(data.user.password, 10),
    name: data.user.name,
  });
  await Expense.insertMany(
    data.expenses.map((e) => ({ ...e, date: new Date(e.date), userId: user._id }))
  );

  console.log(`Seeded database "${DB_NAME}":`);
  console.log(`  users: 1, categories: ${data.categories.length}, expenses: ${data.expenses.length}`);
  console.log(`  test login: ${data.user.username} / ${data.user.password}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
