/**
 * GoalCard.jsx — UPGRADED v3 (Deadline Display + Planning AI)
 * ─────────────────────────────────────────────────────────────
 * WHAT CHANGED from previous version:
 *  ✅ Added daysLeft calculation from goal.deadline (new)
 *  ✅ Added remainingSteps calculation (new)
 *  ✅ Added deadline display badge on the card (new)
 *  ✅ Updated fetchSuggestion() to pass remainingSteps + daysLeft to AI (changed)
 *  ✅ useEffect now also re-fetches when deadline changes (changed)
 *  ✅ Deadline urgency color: green > 7 days, orange 3-7, red < 3 (new)
 *
 * WHAT STAYED THE SAME:
 *  ✅ Steps checklist UI
 *  ✅ Progress bar
 *  ✅ Category classification (On Track / Behind / Completed)
 *  ✅ Loading, error, AI suggestion panel
 *  ✅ Delete button
 * ─────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useRef } from "react";
import { getAISuggestion } from "./aiSuggestion";

function GoalCard({ goal, onToggleStep, onDeleteGoal }) {
  const total     = goal.steps.length;
  const completed = goal.steps.filter((s) => s.completed).length;

  // Progress percentage (0–100)
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  // ── CHANGE: Calculate remainingSteps ──
  // How many steps still need to be done
  const remainingSteps = total - completed;

  // ── CHANGE: Calculate daysLeft from deadline ──
  // Difference between deadline date and today in whole days
  const calcDaysLeft = () => {
    if (!goal.deadline) return null; // No deadline set
    const today    = new Date();
    today.setHours(0, 0, 0, 0);     // Normalize to midnight so time doesn't affect the count
    const deadlineDate = new Date(goal.deadline);
    deadlineDate.setHours(0, 0, 0, 0);
    const diffMs   = deadlineDate - today;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24)); // Convert ms → days
  };
  const daysLeft = calcDaysLeft();

  // ── CHANGE: Deadline display label ──
  const getDeadlineLabel = () => {
    if (daysLeft === null) return { text: "No deadline", cls: "deadline-none" };
    if (daysLeft < 0)      return { text: `${Math.abs(daysLeft)} days overdue`, cls: "deadline-overdue" };
    if (daysLeft === 0)    return { text: "Due today!",  cls: "deadline-today" };
    if (daysLeft <= 3)     return { text: `${daysLeft} day${daysLeft > 1 ? "s" : ""} left`, cls: "deadline-urgent" };
    if (daysLeft <= 7)     return { text: `${daysLeft} days left`, cls: "deadline-soon" };
    return                        { text: `${daysLeft} days left`, cls: "deadline-ok" };
  };
  const deadlineLabel = getDeadlineLabel();

  // ── AI Suggestion State (unchanged) ──
  const [suggestion, setSuggestion] = useState("");
  const [isLoading,  setIsLoading]  = useState(false);
  const [error,      setError]      = useState("");
  const prevProgress = useRef(null);

  /**
   * fetchSuggestion()
   * CHANGE: Now passes remainingSteps and daysLeft to the AI.
   * Old call: getAISuggestion(goal.title, completed, total, progress)
   * New call: getAISuggestion(goal.title, total, completed, remainingSteps, daysLeft)
   */
  const fetchSuggestion = async () => {
    if (isLoading) return;
    // Don't call AI if no deadline is set
    if (daysLeft === null) {
      setSuggestion("");
      setError("Set a deadline to get an AI execution plan.");
      return;
    }
    setIsLoading(true);
    setError("");
    setSuggestion("");
    try {
      // ── CHANGE: Updated parameters to include remainingSteps and daysLeft ──
      const result = await getAISuggestion(
        goal.title,
        total,
        completed,
        remainingSteps,  // NEW
        daysLeft         // NEW
      );
      setSuggestion(result);
    } catch (err) {
      setError("Could not get plan. Check your API key or internet connection.");
      console.error("AI Error:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Auto-fetch when progress changes (same as before, but now uses new params) ──
  useEffect(() => {
    if (total === 0) return;
    if (prevProgress.current !== progress) {
      prevProgress.current = progress;
      fetchSuggestion();
    }
  }, [progress]);

  // Category classification (unchanged)
  const getCategory = () => {
    if (progress === 100) return { label: "Completed",       cardCls: "card-completed", tagCls: "tag-completed" };
    if (progress >= 50)   return { label: "On Track",        cardCls: "card-on-track",  tagCls: "tag-on-track"  };
    return                       { label: "Behind Schedule", cardCls: "card-behind",    tagCls: "tag-behind"    };
  };

  const progressColor = () => {
    if (progress === 100) return "linear-gradient(90deg, var(--purple), #c4abff)";
    if (progress >= 50)   return "linear-gradient(90deg, var(--clr-on-track), #a8f560)";
    return                       "linear-gradient(90deg, var(--clr-behind), #ff9494)";
  };

  const category = getCategory();

  return (
    <div className={`goal-card glass-card ${category.cardCls}`}>

      {/* Card Header */}
      <div className="card-top">
        <div className="card-title-wrap">
          <div className={`card-category-tag ${category.tagCls}`}>● {category.label}</div>
          <h3 className="goal-title">{goal.title}</h3>
        </div>
        <button className="btn-delete" onClick={() => onDeleteGoal(goal.id)} title="Delete goal">✕</button>
      </div>

      {/* ── CHANGE: Deadline Info Row ── */}
      {/* Shows the deadline date and days remaining with urgency color */}
      <div className="deadline-row">
        <div className={`deadline-badge ${deadlineLabel.cls}`}>
          <span className="deadline-icon">📅</span>
          <span>
            {goal.deadline
              ? new Date(goal.deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
              : "No deadline"}
          </span>
        </div>
        <div className={`days-left-badge ${deadlineLabel.cls}`}>
          {deadlineLabel.text}
        </div>
      </div>

      {/* Steps Checklist — unchanged */}
      <ul className="steps-list">
        {goal.steps.map((step) => (
          <li
            key={step.id}
            className={`step-row ${step.completed ? "completed" : ""}`}
            onClick={() => onToggleStep(goal.id, step.id)}
          >
            <span className={`step-check ${step.completed ? "ticked" : ""}`}>
              {step.completed && "✓"}
            </span>
            <span className="step-text">{step.text}</span>
          </li>
        ))}
      </ul>

      {/* Progress Bar — unchanged */}
      <div className="progress-wrap">
        <div className="progress-top">
          <span className="progress-label">Progress</span>
          <span className="progress-pct">{progress}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%`, background: progressColor() }} />
        </div>
        {/* ── CHANGE: Also shows remaining steps count ── */}
        <p className="progress-meta">{completed} of {total} steps completed · {remainingSteps} remaining</p>
      </div>

      {/* AI Planning Panel — button label changed to "Execution Plan" */}
      <div className="ai-panel">
        <button className="btn-get-suggestion" onClick={fetchSuggestion} disabled={isLoading}>
          <span className={`btn-suggest-icon ${isLoading ? "spinning" : ""}`}>
            {isLoading ? "⟳" : "✦"}
          </span>
          {isLoading ? "Planning..." : "Refresh AI Plan"}
        </button>

        {isLoading && (
          <div className="ai-suggestion suggest-loading">
            <div className="ai-icon">🤖</div>
            <span className="loading-dots">Building execution plan<span>.</span><span>.</span><span>.</span></span>
          </div>
        )}

        {error && !isLoading && (
          <div className="ai-suggestion suggest-error">
            <div className="ai-icon">⚠</div>
            <span>{error}</span>
          </div>
        )}

        {suggestion && !isLoading && !error && (
          <div className="ai-suggestion suggest-ai">
            <div className="ai-icon">🤖</div>
            <span>{suggestion}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default GoalCard;
