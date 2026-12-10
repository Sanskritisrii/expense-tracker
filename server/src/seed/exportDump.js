// Writes every collection to a JSON file in the database/ folder.  Run:  npm run export
// These files are the "dump of the MongoDB tables" for the submission.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User");
const Category = require("../models/Category");
const Expense = require("../models/Expense");

async function run() {
  const { MONGO_URI, DB_NAME = "expense_tracker" } = process.env;
  if (!MONGO_URI) throw new Error("MONGO_URI is missing. Copy .env.example to .env first.");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  const { EJSON } = mongoose.mongo.BSON; // keeps ids and dates in a format mongoimport understands
  const folder = path.join(__dirname, "..", "..", "database");
  fs.mkdirSync(folder, { recursive: true });

  const collections = { users: User, categories: Category, expenses: Expense };
  for (const [name, Model] of Object.entries(collections)) {
    const docs = await Model.find({}).sort({ _id: 1 }).lean();
    fs.writeFileSync(path.join(folder, `${name}.json`), EJSON.stringify(docs, null, 2, { relaxed: true }));
    console.log(`${name}.json  (${docs.length} documents)`);
  }
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Export failed:", err.message);
  process.exit(1);
});
