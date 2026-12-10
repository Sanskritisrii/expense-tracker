const express = require("express");
const Category = require("../models/Category");
const auth = require("../middleware/auth");
const wrap = require("../utils/wrap");

const router = express.Router();
router.use(auth);

// GET /api/categories  ->  [{ name, subCategories: [...] }]
router.get(
  "/",
  wrap(async (req, res) => {
    const list = await Category.find({}).sort({ _id: 1 }).lean();
    res.json(list.map((c) => ({ name: c.name, subCategories: c.subCategories })));
  })
);

module.exports = router;
