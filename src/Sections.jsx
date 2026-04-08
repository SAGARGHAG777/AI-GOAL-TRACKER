import GoalCard from "./GoalCard";

/**
 * Sections Component
 * Categorizes goals into 3 sections and renders them:
 *   1. On Track     – progress >= 50% but not complete
 *   2. Behind       – progress < 50%
 *   3. Completed    – 100% done
 */
function Sections({ goals, onToggleStep, onDeleteGoal }) {

  // Calculate progress % for any goal
  const getProgress = (goal) => {
    if (!goal.steps.length) return 0;
    return Math.round(goal.steps.filter((s) => s.completed).length / goal.steps.length * 100);
  };

  // Sort goals into categories
  const onTrack   = goals.filter((g) => { const p = getProgress(g); return p >= 50 && p < 100; });
  const behind    = goals.filter((g) => getProgress(g) < 50);
  const completed = goals.filter((g) => getProgress(g) === 100);

  // Reusable section renderer
  const renderSection = ({ label, pillCls, dotCls, items }) => (
    <div className="section-block">
      <div className="section-head">
        <div className={`section-pill ${pillCls}`}>
          <span className={`pill-dot ${dotCls}`} />
          {label}
        </div>
        <div className="section-divider" />
        <span className="section-count-badge">{items.length} goal{items.length !== 1 ? "s" : ""}</span>
      </div>

      {items.length === 0
        ? <div className="empty-section">No goals in this category yet.</div>
        : <div className="cards-grid">
            {items.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onToggleStep={onToggleStep}
                onDeleteGoal={onDeleteGoal}
              />
            ))}
          </div>
      }
    </div>
  );

  return (
    <div className="sections-wrapper">
      {renderSection({ label: "On Track",        pillCls: "pill-on-track",  dotCls: "dot-on-track",  items: onTrack   })}
      {renderSection({ label: "Behind Schedule", pillCls: "pill-behind",    dotCls: "dot-behind",    items: behind    })}
      {renderSection({ label: "Completed",       pillCls: "pill-completed", dotCls: "dot-completed", items: completed })}
    </div>
  );
}

export default Sections;
