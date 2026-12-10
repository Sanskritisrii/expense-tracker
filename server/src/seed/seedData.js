// Starting data. Change the name, username and expenses to your own.
exports.user = { username: "demo_user", password: "demo123", name: "Demo User" };

exports.categories = [
  { name: "Food", subCategories: ["Groceries", "Eating out", "Chai and snacks"] },
  { name: "Travel", subCategories: ["Auto fare", "Bus", "Train"] },
  { name: "Study", subCategories: ["Books", "Tuition", "Stationery"] },
  { name: "Bills", subCategories: ["Mobile recharge", "Electricity", "Internet"] },
];

exports.expenses = [
  { title: "Weekly groceries", date: "2026-11-20", paymentMode: "UPI", categories: ["Food"], subCategories: ["Groceries"],
    items: [{ name: "Rice (5 kg)", amount: 450, quantity: 1 }, { name: "Vegetables", amount: 220, quantity: 2 }] },
  { title: "Auto fare to college", date: "2026-11-19", paymentMode: "Cash", categories: ["Travel"], subCategories: ["Auto fare"],
    items: [{ name: "Auto (both ways)", amount: 80, quantity: 2 }] },
  { title: "Mobile recharge", date: "2026-11-15", paymentMode: "UPI", categories: ["Bills"], subCategories: ["Mobile recharge"],
    items: [{ name: "28 day plan", amount: 299, quantity: 1 }] },
  { title: "Notebook and pens", date: "2026-11-12", paymentMode: "Cash", categories: ["Study"], subCategories: ["Stationery"],
    items: [{ name: "Notebook", amount: 95, quantity: 1 }, { name: "Pens (pack of 5)", amount: 50, quantity: 1 }] },
  { title: "Chai and snacks", date: "2026-11-10", paymentMode: "Cash", categories: ["Food"], subCategories: ["Chai and snacks"],
    items: [{ name: "Chai", amount: 40, quantity: 2 }, { name: "Samosa", amount: 20, quantity: 1 }] },
  { title: "Dinner with friends", date: "2026-11-22", paymentMode: "UPI", categories: ["Food"], subCategories: ["Eating out"],
    items: [{ name: "Thali", amount: 180, quantity: 2 }, { name: "Cold drinks", amount: 60, quantity: 2 }] },
  { title: "Tuition fee", date: "2026-11-25", paymentMode: "Net banking", categories: ["Study"], subCategories: ["Tuition"],
    items: [{ name: "Monthly fee", amount: 1500, quantity: 1 }] },
  { title: "Electricity bill", date: "2026-11-28", paymentMode: "UPI", categories: ["Bills"], subCategories: ["Electricity"],
    items: [{ name: "November bill", amount: 620, quantity: 1 }] },
];
