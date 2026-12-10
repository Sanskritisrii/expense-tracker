const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Category = require("../models/Category");
const auth = require("../middleware/auth");
const wrap = require("../utils/wrap");
const { validateExpense } = require("../validators/expense");

const router = express.Router();
router.use(auth); // every expense service needs a logged-in user

// Shape sent to the front end
function toClient(e) {
  return {
    id: String(e._id),
    userId: String(e.userId),
    title: e.title,
    date: new Date(e.date).toISOString().slice(0, 10),
    paymentMode: e.paymentMode,
    categories: e.categories,
    subCategories: e.subCategories,
    items: e.items.map((i) => ({ name: i.name, amount: i.amount, quantity: i.quantity })),
  };
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const notFound = (res) => res.status(404).json({ message: "Expense not found." });

// GET /api/expenses?search=&category=   -> the logged-in user's expenses, newest first
router.get(
  "/",
  wrap(async (req, res) => {
    const filter = { userId: req.userId };
    const { search, category } = req.query;
    if (typeof search === "string" && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
    }
    if (typeof category === "string" && category) filter.categories = category;

    const list = await Expense.find(filter).sort({ date: -1, _id: -1 }).lean();
    res.json(list.map(toClient));
  })
);

// GET /api/expenses/:id
router.get(
  "/:id",
  wrap(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.userId }).lean();
    if (!expense) return notFound(res);
    res.json(toClient(expense));
  })
);

// POST /api/expenses  -> creates an expense
router.post(
  "/",
  wrap(async (req, res) => {
    const categoryDocs = await Category.find({}).lean();
    const { errors, data } = validateExpense(req.body, categoryDocs);
    if (errors) return res.status(400).json({ message: "Please fix the highlighted problems.", errors });

    const created = await Expense.create({ ...data, userId: req.userId });
    res.status(201).json(toClient(created.toObject()));
  })
);

// PUT /api/expenses/:id  -> updates an expense
router.put(
  "/:id",
  wrap(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const categoryDocs = await Category.find({}).lean();
    const { errors, data } = validateExpense(req.body, categoryDocs);
    if (errors) return res.status(400).json({ message: "Please fix the highlighted problems.", errors });

    const updated = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      data,
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) return notFound(res);
    res.json(toClient(updated));
  })
);

// DELETE /api/expenses/:id
router.delete(
  "/:id",
  wrap(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const result = await Expense.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) return notFound(res);
    res.status(204).end();
  })
);

module.exports = router;
