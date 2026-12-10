// Colours for each category (display only)
export const categoryStyle = {
  Food: { color: "#f97316", bg: "#ffedd5" },
  Travel: { color: "#2563eb", bg: "#dbeafe" },
  Study: { color: "#7c3aed", bg: "#ede9fe" },
  Bills: { color: "#db2777", bg: "#fce7f3" },
};
export const fallbackStyle = { color: "#475569", bg: "#e2e8f0" };
export const styleFor = (name) => categoryStyle[name] || fallbackStyle;

export const paymentModes = ["UPI", "Cash", "Debit card", "Credit card", "Net banking"];

export const rupees = (n) => "₹ " + Number(n).toLocaleString("en-IN");
export const totalOf = (expense) => expense.items.reduce((sum, item) => sum + Number(item.amount), 0);
