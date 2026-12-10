// Run with:  npm test
// Tests the services (routes, login, validation, ownership) using the in-memory stand-in.
process.env.JWT_SECRET = "test-secret";
const { test, before, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const fake = require("./fakeDb");
const app = require("../src/app");

let token, otherToken;
const validExpense = () => ({
  title: "Bus pass", date: "2026-12-01", paymentMode: "UPI",
  categories: ["Travel"], subCategories: ["Bus"], items: [{ name: "Monthly pass", amount: 400, quantity: 1 }],
});
const login = async (username, password) =>
  (await request(app).post("/api/auth/login").send({ username, password })).body.token;

before(() => fake.install());
beforeEach(async () => {
  await fake.reset();
  token = await login("demo_user", "demo123");
  otherToken = await login("other_user", "other123");
});
const as = (t) => ({ Authorization: `Bearer ${t}` });

test("login works with the right password", async () => {
  const res = await request(app).post("/api/auth/login").send({ username: "demo_user", password: "demo123" });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.name, "Demo User");
  assert.ok(res.body.token);
});

test("login rejects a wrong password, unknown user and empty input", async () => {
  const wrong = await request(app).post("/api/auth/login").send({ username: "demo_user", password: "nope" });
  const unknown = await request(app).post("/api/auth/login").send({ username: "nobody", password: "x" });
  const empty = await request(app).post("/api/auth/login").send({});
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(empty.status, 400);
});

test("services need a valid token", async () => {
  assert.equal((await request(app).get("/api/expenses")).status, 401);
  assert.equal((await request(app).get("/api/expenses").set(as("garbage"))).status, 401);
  assert.equal((await request(app).get("/api/categories")).status, 401);
});

test("categories come back with sub categories", async () => {
  const res = await request(app).get("/api/categories").set(as(token));
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.map((c) => c.name), ["Food", "Travel", "Study", "Bills"]);
  assert.ok(res.body[0].subCategories.includes("Groceries"));
});

test("list returns only my expenses, newest first", async () => {
  const mine = await request(app).get("/api/expenses").set(as(token));
  assert.equal(mine.status, 200);
  assert.equal(mine.body.length, 8);
  const dates = mine.body.map((e) => e.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(mine.body[0].date.length, 10);
  const theirs = await request(app).get("/api/expenses").set(as(otherToken));
  assert.equal(theirs.body.length, 0);
});

test("search and category filters work", async () => {
  const s = await request(app).get("/api/expenses?search=groc").set(as(token));
  assert.deepEqual(s.body.map((e) => e.title), ["Weekly groceries"]);
  const c = await request(app).get("/api/expenses?category=Study").set(as(token));
  assert.equal(c.body.length, 2);
});

test("one expense can be read, and another user cannot read it", async () => {
  const list = await request(app).get("/api/expenses").set(as(token));
  const id = list.body[0].id;
  assert.equal((await request(app).get(`/api/expenses/${id}`).set(as(token))).status, 200);
  assert.equal((await request(app).get(`/api/expenses/${id}`).set(as(otherToken))).status, 404);
  assert.equal((await request(app).get("/api/expenses/not-an-id").set(as(token))).status, 404);
});

test("create saves a valid expense", async () => {
  const res = await request(app).post("/api/expenses").set(as(token)).send(validExpense());
  assert.equal(res.status, 201);
  assert.equal(res.body.title, "Bus pass");
  assert.equal(res.body.date, "2026-12-01");
  const list = await request(app).get("/api/expenses").set(as(token));
  assert.equal(list.body.length, 9);
});

test("create rejects bad input with clear messages", async () => {
  const bad = { title: " ", date: "31-12-2026", paymentMode: "Barter", categories: [], subCategories: ["Bus"],
    items: [{ name: "", amount: -5, quantity: 1.5 }] };
  const res = await request(app).post("/api/expenses").set(as(token)).send(bad);
  assert.equal(res.status, 400);
  const text = res.body.errors.join(" | ");
  for (const part of ["Title is required", "valid date", "Payment mode", "at least one category", "name is required", "amount must", "quantity must"]) {
    assert.ok(text.includes(part), `missing message: ${part}`);
  }
  const noItems = await request(app).post("/api/expenses").set(as(token)).send({ ...validExpense(), items: [] });
  assert.equal(noItems.status, 400);
});

test("sub categories must belong to the chosen categories", async () => {
  const res = await request(app).post("/api/expenses").set(as(token))
    .send({ ...validExpense(), subCategories: ["Groceries"] });
  assert.equal(res.status, 400);
});

test("update changes my expense, and not someone else's", async () => {
  const id = (await request(app).get("/api/expenses").set(as(token))).body[0].id;
  const ok = await request(app).put(`/api/expenses/${id}`).set(as(token)).send({ ...validExpense(), title: "Renamed" });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.title, "Renamed");
  const blocked = await request(app).put(`/api/expenses/${id}`).set(as(otherToken)).send(validExpense());
  assert.equal(blocked.status, 404);
  const invalid = await request(app).put(`/api/expenses/${id}`).set(as(token)).send({ ...validExpense(), title: "" });
  assert.equal(invalid.status, 400);
});

test("delete removes my expense only", async () => {
  const id = (await request(app).get("/api/expenses").set(as(token))).body[0].id;
  assert.equal((await request(app).delete(`/api/expenses/${id}`).set(as(otherToken))).status, 404);
  assert.equal((await request(app).delete(`/api/expenses/${id}`).set(as(token))).status, 204);
  assert.equal((await request(app).get(`/api/expenses/${id}`).set(as(token))).status, 404);
});

test("broken JSON and unknown routes get JSON errors", async () => {
  const broken = await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{oops");
  assert.equal(broken.status, 400);
  assert.equal((await request(app).get("/api/nothing")).status, 404);
});
