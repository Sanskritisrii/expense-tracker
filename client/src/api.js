// All calls to the Node.js server live here.
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const TOKEN_KEY = "et_token";
const USER_KEY = "et_user";

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage can be blocked */ }
}
function remove(key) {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

export function getUser() {
  if (!read(TOKEN_KEY)) return null;
  try { return JSON.parse(read(USER_KEY)); } catch { return null; }
}

export function logout() {
  remove(TOKEN_KEY);
  remove(USER_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = read(TOKEN_KEY);
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error("Cannot reach the server. Please check that it is running.");
  }

  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      // the login has expired: go back to the Login page
      logout();
      window.location.assign("/");
    }
    const error = new Error((data && data.message) || "Something went wrong. Please try again.");
    error.details = data && data.errors;
    throw error;
  }
  return data;
}

export async function login(username, password) {
  const data = await request("/api/auth/login", { method: "POST", body: { username, password }, auth: false });
  write(TOKEN_KEY, data.token);
  write(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export const getCategories = () => request("/api/categories");
export const getExpenses = () => request("/api/expenses");
export const getExpense = (id) => request(`/api/expenses/${id}`);
export const saveExpense = (expense) =>
  expense.id
    ? request(`/api/expenses/${expense.id}`, { method: "PUT", body: expense })
    : request("/api/expenses", { method: "POST", body: expense });
