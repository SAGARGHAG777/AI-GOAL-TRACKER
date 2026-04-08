import { useState, useEffect } from "react";
import GoalForm from "./GoalForm";
import Sections from "./Sections";
import "./App.css";

/**
 * App Component — Root of the application
 * Manages global goals state with localStorage persistence.
 * Passes event handlers down to child components via props.
 */
function App() {
  // Load goals from localStorage on first render
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem("goalmind-goals");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);

  // Save goals to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("goalmind-goals", JSON.stringify(goals));
  }, [goals]);

  // Add a new goal
  const handleAddGoal = (newGoal) => {
    setGoals((prev) => [newGoal, ...prev]);
    setShowForm(false);
  };

  // Toggle a step's completed status
  const handleToggleStep = (goalId, stepId) => {
    setGoals((prev) =>
      prev.map((goal) =>
        goal.id === goalId
          ? { ...goal, steps: goal.steps.map((step) =>
              step.id === stepId ? { ...step, completed: !step.completed } : step
            )}
          : goal
      )
    );
  };

  // Delete a goal
  const handleDeleteGoal = (goalId) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  // Summary stats for header
  const total  = goals.length;
  const done   = goals.filter((g) => g.steps.length > 0 && g.steps.every((s) => s.completed)).length;
  const active = total - done;

  return (
    <div className="app-shell">
      {/* Animated background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-inner">

          {/* Brand */}
          <div className="brand">
            <div className="brand-logo">◈</div>
            <div className="brand-text">
              <div className="brand-name">GoalMind</div>
              <div className="brand-tagline">AI Goal Tracker</div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-strip">
            <div className="stat-chip">
              <span className="stat-dot all" />
              <div className="stat-info">
                <span className="stat-num">{total}</span>
                <span className="stat-label">Total</span>
              </div>
            </div>
            <div className="stat-chip">
              <span className="stat-dot active" />
              <div className="stat-info">
                <span className="stat-num">{active}</span>
                <span className="stat-label">Active</span>
              </div>
            </div>
            <div className="stat-chip">
              <span className="stat-dot done" />
              <div className="stat-info">
                <span className="stat-num">{done}</span>
                <span className="stat-label">Done</span>
              </div>
            </div>
          </div>

          {/* New Goal Button */}
          <button
            className={`btn-new-goal ${showForm ? "is-cancel" : ""}`}
            onClick={() => setShowForm((v) => !v)}
          >
            <span className="btn-icon">{showForm ? "✕" : "+"}</span>
            <span>{showForm ? "Cancel" : "New Goal"}</span>
          </button>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="app-main">

        {/* Collapsible Goal Form */}
        <div className={`form-slide ${showForm ? "open" : ""}`}>
          {showForm && <GoalForm onAddGoal={handleAddGoal} />}
        </div>

        {/* Empty State */}
        {goals.length === 0 && !showForm && (
          <div className="empty-state">
            <div className="empty-visual">◈</div>
            <h2>No goals yet</h2>
            <p>
              Click <span className="empty-accent">+ New Goal</span> to start setting goals and let AI track your progress.
            </p>
          </div>
        )}

        {/* Goals Sections */}
        {goals.length > 0 && (
          <Sections
            goals={goals}
            onToggleStep={handleToggleStep}
            onDeleteGoal={handleDeleteGoal}
          />
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        GoalMind <span className="footer-dot">◆</span> AI Goal Tracker <span className="footer-dot">◆</span> Built with React + Vite
      </footer>
    </div>
  );
}

export default App;
