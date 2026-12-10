const { PAYMENT_MODES } = require("../config/constants");

// Checks an expense sent by the front end.
// categoryDocs is the list from the categories collection.
// Returns { errors } when something is wrong, or { data } with clean values.
function validateExpense(body, categoryDocs) {
  const errors = [];
  const b = body || {};

  const title = typeof b.title === "string" ? b.title.trim() : "";
  if (!title) errors.push("Title is required.");
  else if (title.length > 100) errors.push("Title must be 100 characters or fewer.");

  const date =
    typeof b.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? new Date(b.date) : null;
  if (!date || Number.isNaN(date.getTime())) errors.push("Date must be a valid date (YYYY-MM-DD).");

  if (!PAYMENT_MODES.includes(b.paymentMode)) errors.push("Payment mode is not valid.");

  const known = new Map(categoryDocs.map((c) => [c.name, c.subCategories]));
  const categories = [...new Set(Array.isArray(b.categories) ? b.categories : [])];
  if (categories.length === 0) errors.push("Select at least one category.");
  else if (!categories.every((c) => typeof c === "string" && known.has(c))) {
    errors.push("One or more categories are not valid.");
  }

  const subCategories = [...new Set(Array.isArray(b.subCategories) ? b.subCategories : [])];
  const allowedSubs = categories.filter((c) => known.has(c)).flatMap((c) => known.get(c));
  if (!subCategories.every((s) => allowedSubs.includes(s))) {
    errors.push("Sub categories must belong to the selected categories.");
  }

  const rawItems = Array.isArray(b.items) ? b.items : [];
  if (rawItems.length === 0) errors.push("Add at least one item.");
  const items = rawItems.map((it, i) => {
    const n = i + 1;
    const name = it && typeof it.name === "string" ? it.name.trim() : "";
    const amount = Number(it && it.amount);
    const quantity = it && it.quantity !== undefined ? Number(it.quantity) : 1;
    if (!name) errors.push(`Item ${n}: name is required.`);
    if (!(amount > 0)) errors.push(`Item ${n}: amount must be more than 0.`);
    if (!Number.isInteger(quantity) || quantity < 1) {
      errors.push(`Item ${n}: quantity must be a whole number, 1 or more.`);
    }
    return { name, amount, quantity };
  });

  if (errors.length) return { errors };
  return { data: { title, date, paymentMode: b.paymentMode, categories, subCategories, items } };
}

module.exports = { validateExpense };
