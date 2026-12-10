const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const wrap = require("../utils/wrap");

const router = express.Router();

// POST /api/auth/login  { username, password }  ->  { token, user: { id, name } }
router.post(
  "/login",
  wrap(async (req, res) => {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
      return res.status(400).json({ message: "Please enter both username and password." });
    }

    const user = await User.findOne({ username: username.trim() });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) return res.status(401).json({ message: "Wrong username or password." });

    const token = jwt.sign({ userId: String(user._id) }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user: { id: String(user._id), name: user.name } });
  })
);

module.exports = router;
