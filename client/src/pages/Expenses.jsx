import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import Icon from "../components/Icon.jsx";
import { getExpenses } from "../api.js";
import { useLoading } from "../LoadingContext.jsx";
import { styleFor, rupees, totalOf } from "../constants.js";

const prettyDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Expenses() {
  const navigate = useNavigate();
  const { start, stop } = useLoading();
  const [expenses, setExpenses] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // goes up when the user clicks Try again

  // Load the user's expenses from the server
  useEffect(() => {
    let cancelled = false;
    start();
    setError("");
    getExpenses()
      .then((list) => {
        if (cancelled) return;
        setExpenses(list);
        setReady(true);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(stop);
    return () => { cancelled = true; };
  }, [attempt, start, stop]);

  const total = expenses.reduce((sum, e) => sum + totalOf(e), 0);

  // The category that appears in most expenses
  const counts = {};
  expenses.forEach((e) => e.categories.forEach((c) => (counts[c] = (counts[c] || 0) + 1)));
  const topCategory = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || "-";

  return (
    <>
      <Header />
      <div className="page">
        {error && (
          <div className="banner">
            <span>{error}</span>
            <button className="btn outline" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          </div>
        )}

        {ready && (
          <>
            <section className="stats">
              <div className="stat" style={{ background: "linear-gradient(135deg,#0f766e,#14b8a6)" }}>
                <small>Total spent</small><b>{rupees(total)}</b>
              </div>
              <div className="stat" style={{ background: "linear-gradient(135deg,#1d4ed8,#60a5fa)" }}>
                <small>Expenses added</small><b>{expenses.length}</b>
              </div>
              <div className="stat" style={{ background: "linear-gradient(135deg,#ea580c,#fb923c)" }}>
                <small>Top category</small><b>{topCategory}</b>
              </div>
            </section>

            <div className="title-row">
              <h1>My Expenses</h1>
              <button className="btn amber" onClick={() => navigate("/expenses/new")}>+ Add New Expense</button>
            </div>

            {expenses.length === 0 && <p className="muted">No expenses yet. Click "Add New Expense" to add your first one.</p>}

            {expenses.map((e) => {
              const main = e.categories[0];
              return (
                <button key={e.id} className="row" onClick={() => navigate(`/expenses/${e.id}`)}>
                  <div className="circle" style={{ background: styleFor(main).color, width: 44, height: 44 }}>
                    <Icon name={main ? main.toLowerCase() : "coin"} size={22} />
                  </div>
                  <div className="row-title">
                    <b>{e.title}</b>
                    <div>
                      {e.categories.map((c) => (
                        <span key={c} className="chip" style={{ background: styleFor(c).bg, color: styleFor(c).color }}>{c}</span>
                      ))}
                    </div>
                  </div>
                  <div className="row-date">{prettyDate(e.date)}</div>
                  <div className="row-amount">{rupees(totalOf(e))}</div>
                  <Icon name="chevron" color="#9ca3af" size={20} />
                </button>
              );
            })}
          </>
        )}
      </div>
    </>
  );
}
