/**
 * GoalForm.jsx — UPGRADED v3 (Deadline Input Added)
 * ──────────────────────────────────────────────────
 * WHAT CHANGED from previous version:
 *  ✅ Added `deadline` state (new)
 *  ✅ Added date picker field in the form UI (new)
 *  ✅ Added deadline validation — user must pick a future date (new)
 *  ✅ `deadline` is now included in the goal object sent to App.jsx (new)
 *  ✅ minDate set to today so past dates can't be selected (new)
 *
 * WHAT STAYED THE SAME:
 *  ✅ Title input
 *  ✅ Steps input with preview
 *  ✅ Add/remove step logic
 *  ✅ Form layout and styles
 * ──────────────────────────────────────────────────
 */

import { useState } from "react";

function GoalForm({ onAddGoal }) {
  const [title,    setTitle]    = useState("");
  const [stepText, setStepText] = useState("");
  const [steps,    setSteps]    = useState([]);
  const [error,    setError]    = useState("");

  // ── CHANGE: New state for deadline ──
  const [deadline, setDeadline] = useState("");

  // Add a step to the preview list
  const handleAddStep = () => {
    if (!stepText.trim()) return;
    setSteps([...steps, { id: Date.now(), text: stepText.trim(), completed: false }]);
    setStepText("");
  };

  // Remove a step before submitting
  const handleRemoveStep = (id) => setSteps(steps.filter((s) => s.id !== id));

  // Submit goal to parent App
  const handleSubmit = () => {
    if (!title.trim())      { setError("Please enter a goal title.");           return; }
    if (steps.length === 0) { setError("Add at least one step to your goal."); return; }

    // ── CHANGE: Validate deadline is selected ──
    if (!deadline)          { setError("Please select a deadline for your goal."); return; }

    setError("");

    // ── CHANGE: deadline is now included in the goal object ──
    onAddGoal({
      id: Date.now(),
      title: title.trim(),
      steps,
      deadline,                          // NEW FIELD ← stored as "YYYY-MM-DD" string
      createdAt: new Date().toISOString(),
    });

    // Reset all fields including deadline
    setTitle("");
    setSteps([]);
    setStepText("");
    setDeadline("");                     // CHANGE: reset deadline too
  };

  // Add step on Enter key
  const handleKeyDown = (e) => { if (e.key === "Enter") handleAddStep(); };

  // ── CHANGE: Calculate today's date in YYYY-MM-DD format for the min attribute ──
  // This prevents users from selecting a past date
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="goal-form glass-card">
      {/* Form Header — unchanged */}
      <div className="form-header">
        <div className="form-header-icon">✦</div>
        <div>
          <div className="form-title">Create New Goal</div>
          <div className="form-subtitle">Set a deadline and let AI plan your schedule</div>
        </div>
      </div>

      <div className="form-grid">

        {/* Goal Title — unchanged */}
        <div className="field-wrap">
          <label className="field-label">
            <span className="label-dot" />
            Goal Title
          </label>
          <input
            className="field-input"
            type="text"
            placeholder="e.g. Read a book, Learn React, Get fit..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* ── CHANGE: New Deadline Field ── */}
        <div className="field-wrap">
          <label className="field-label">
            <span className="label-dot" />
            Deadline
          </label>
          <input
            className="field-input deadline-input"
            type="date"
            value={deadline}
            min={todayStr}             /* Prevents selecting past dates */
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>

        {/* Steps — unchanged */}
        <div className="field-wrap">
          <label className="field-label">
            <span className="label-dot" />
            Add Steps
          </label>
          <div className="step-input-row">
            <input
              className="field-input"
              type="text"
              placeholder="Type a step and press Enter or click +"
              value={stepText}
              onChange={(e) => setStepText(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className="btn-add-step" onClick={handleAddStep} title="Add step">+</button>
          </div>

          {steps.length > 0 && (
            <div className="steps-preview">
              {steps.map((step, i) => (
                <div key={step.id} className="step-preview-item">
                  <span className="step-badge">{i + 1}</span>
                  <span className="step-preview-text">{step.text}</span>
                  <button className="btn-remove" onClick={() => handleRemoveStep(step.id)} title="Remove">×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Error — unchanged */}
        {error && <div className="form-error">⚠ {error}</div>}

        {/* Submit — unchanged */}
        <button className="btn-submit" onClick={handleSubmit}>
          <span>Create Goal</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default GoalForm;
