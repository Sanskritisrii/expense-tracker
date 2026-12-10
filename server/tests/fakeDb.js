// A tiny in-memory stand-in for the three models, so the API tests run without a database.
// It only supports the exact calls the routes make. The real app uses MongoDB.
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const Category = require("../src/models/Category");
const Expense = require("../src/models/Expense");

const db = { users: [], categories: [], expenses: [] };
const clone = (v) => JSON.parse(JSON.stringify(v), (k, val) => (k === "date" ? new Date(val) : val));

function matches(doc, filter) {
  return Object.entries(filter).every(([key, cond]) => {
    const value = doc[key];
    if (cond && typeof cond === "object" && cond.$regex) {
      return new RegExp(cond.$regex, cond.$options).test(value);
    }
    if (Array.isArray(value)) return value.map(String).includes(String(cond));
    return String(value) === String(cond);
  });
}

// An object that can be awaited, and also supports .sort() and .lean() like a Mongoose query
function query(getValue) {
  return {
    _sort: null,
    sort(s) { this._sort = s; return this; },
    lean() { return this; },
    then(resolve, reject) {
      return Promise.resolve()
        .then(() => {
          let v = getValue();
          if (this._sort && Array.isArray(v)) {
            const [[field, dir]] = Object.entries(this._sort);
            v = [...v].sort((a, b) => {
              const x = field === "_id" ? String(a._id) : a[field];
              const y = field === "_id" ? String(b._id) : b[field];
              return (x > y ? 1 : x < y ? -1 : 0) * dir;
            });
          }
          return v;
        })
        .then(resolve, reject);
    },
  };
}

function install() {
  User.findOne = (f) => query(() => db.users.find((d) => matches(d, f)) || null);
  Category.find = (f) => query(() => db.categories.filter((d) => matches(d, f || {})).map(clone));
  Expense.find = (f) => query(() => db.expenses.filter((d) => matches(d, f)).map(clone));
  Expense.findOne = (f) => query(() => { const d = db.expenses.find((x) => matches(x, f)); return d ? clone(d) : null; });
  Expense.create = async (data) => {
    const doc = clone({ ...data, _id: new mongoose.Types.ObjectId().toString() });
    doc.date = new Date(data.date);
    db.expenses.push(doc);
    return { toObject: () => clone(doc) };
  };
  Expense.findOneAndUpdate = (f, data) => query(() => {
    const i = db.expenses.findIndex((x) => matches(x, f));
    if (i === -1) return null;
    db.expenses[i] = { ...db.expenses[i], ...clone(data), date: new Date(data.date) };
    return clone(db.expenses[i]);
  });
  Expense.deleteOne = async (f) => {
    const i = db.expenses.findIndex((x) => matches(x, f));
    if (i !== -1) db.expenses.splice(i, 1);
    return { deletedCount: i === -1 ? 0 : 1 };
  };
}

// Puts the same starting data as the real seed script into the fake collections
async function reset() {
  const data = require("../src/seed/seedData");
  const id = () => new mongoose.Types.ObjectId().toString();
  db.categories = data.categories.map((c) => ({ _id: id(), ...c }));
  const demo = { _id: id(), username: data.user.username, name: data.user.name,
    passwordHash: await bcrypt.hash(data.user.password, 4) };
  const other = { _id: id(), username: "other_user", name: "Other User", passwordHash: await bcrypt.hash("other123", 4) };
  db.users = [demo, other];
  db.expenses = data.expenses.map((e) => ({ _id: id(), ...e, date: new Date(e.date), userId: demo._id }));
  return { demo, other };
}

module.exports = { install, reset, db };
