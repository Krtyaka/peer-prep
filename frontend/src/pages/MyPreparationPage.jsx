import React, { useMemo, useState } from "react";
import "./MyPreparationPage.css";
import { defaultPreparation } from "../data/preparationData.js";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Plus,
  Target,
  TrendingUp,
  X,
} from "lucide-react";

const initialGoal = { title: "", category: "DSA", target: "", dueDate: "" };
const todayLabel = (value) => {
  if (!value) return "No due date";
  const parsed = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  return Number.isNaN(parsed.getTime())
    ? "Recently"
    : parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export default function MyPreparationPage({
  preparation,
  onUpdatePreparation,
  interviews = [],
  circles = [],
  preparationActivity = [],
}) {
  const [tab, setTab] = useState("Overview");
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goal, setGoal] = useState(initialGoal);
  const [topicDraft, setTopicDraft] = useState({ name: "", category: "DSA" });
  const [skillDraft, setSkillDraft] = useState({
    name: "",
    level: "Not started",
  });
  const [notice, setNotice] = useState("");
  const goals = preparation?.goals || [];
  const activeGoals = goals.filter(
    (item) => Number(item.completed || 0) < Number(item.target || 0),
  );
  const topics = preparation?.topics || [];
  const skills = preparation?.skills || [];
  const completedGoals = goals.filter(
    (item) => item.completed >= item.target,
  ).length;
  const totalTarget = goals.reduce(
    (sum, item) => sum + Number(item.target || 0),
    0,
  );
  const totalDone = goals.reduce(
    (sum, item) =>
      sum + Math.min(Number(item.completed || 0), Number(item.target || 0)),
    0,
  );
  const progress = totalTarget
    ? Math.round((totalDone / totalTarget) * 100)
    : 0;
  const activity = useMemo(() => {
    const interviewItems = interviews
      .filter((item) => item.status === "completed")
      .map((item) => ({
        id: `i-${item.id}`,
        title: `Completed ${item.title || "mock interview"}`,
        detail: "Platform activity · Mock interview",
        date: item.date || "",
        type: "interview",
      }));
    // A circle's completed sessions belong in this student's timeline only
    // when this student is actually a member of that circle.
    const circleItems = circles
      .filter((circle) => (circle.members || []).includes("you"))
      .flatMap((circle) =>
        (circle.sessions || [])
          .filter((session) => session.completed)
          .map((session) => ({
            id: `c-${circle.id}-${session.id}`,
            title: `Completed ${session.title}`,
            detail: `Platform activity · ${circle.name}`,
            date: session.completedAt || session.date || "",
            type: "circle",
          })),
      );
    const savedItems = preparationActivity.map((item) => ({
      id: `saved-${item.id}`,
      title: item.title,
      detail: item.detail || "App-recorded activity",
      date: item.date || item.created_at || "",
      type: item.type || "preparation",
    }));
    const combined = [...savedItems, ...interviewItems, ...circleItems];
    const unique = [
      ...new Map(combined.map((item) => [item.id, item])).values(),
    ];
    return unique.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [interviews, circles, preparationActivity]);

  const patch = (changes) =>
    onUpdatePreparation({ ...preparation, ...changes });
  const addGoal = (event) => {
    event.preventDefault();
    if (!goal.title.trim() || Number(goal.target) < 1) return;
    patch({
      goals: [
        ...goals,
        {
          ...goal,
          id: Date.now(),
          target: Math.max(1, Number(goal.target)),
          completed: 0,
        },
      ],
    });
    setGoal(initialGoal);
    setShowGoalForm(false);
    setNotice("Your preparation goal has been added.");
  };
  const updateGoal = (id, delta) =>
    patch({
      goals: goals.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: Math.max(
                0,
                Math.min(Number(item.target), Number(item.completed) + delta),
              ),
            }
          : item,
      ),
    });
  const updateTopic = (name, status) =>
    patch({
      topics: topics.map((item) =>
        item.name === name ? { ...item, status } : item,
      ),
    });
  const updateSkill = (name, level) =>
    patch({
      skills: skills.map((item) =>
        item.name === name ? { ...item, level } : item,
      ),
    });
  const addTopic = (event) => {
    event.preventDefault();
    const name = topicDraft.name.trim();
    if (!name) return;
    if (topics.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setNotice("That topic is already in your list.");
      return;
    }
    patch({
      topics: [
        ...topics,
        {
          id: Date.now(),
          name,
          category: topicDraft.category,
          status: "Not started",
        },
      ],
    });
    setTopicDraft({ name: "", category: "DSA" });
    setNotice("Your topic has been added.");
  };
  const addSkill = (event) => {
    event.preventDefault();
    const name = skillDraft.name.trim();
    if (!name) return;
    if (skills.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setNotice("That skill is already in your list.");
      return;
    }
    patch({
      skills: [...skills, { id: Date.now(), name, level: skillDraft.level }],
    });
    setSkillDraft({ name: "", level: "Not started" });
    setNotice("Your skill has been added.");
  };

  return (
    <div className="preparation-page">
      <div className="preparation-heading">
        <div>
          <div className="section-kicker">
            MAKE YOUR NEXT MOVE COUNT <span>PERSONAL GROWTH</span>
          </div>
          <h1>My preparation.</h1>
          <p>
            A clear view of what you're learning, practising and working
            towards.
          </p>
        </div>
        <button
          className="button button-primary"
          onClick={() => {
            setTab("Goals");
            setShowGoalForm(true);
          }}
        >
          <Plus size={16} /> Add a goal
        </button>
      </div>
      <div className="preparation-tabs">
        {["Overview", "Goals", "Topics & skills", "Activity"].map((item) => (
          <button
            key={item}
            className={tab === item ? "active" : ""}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {notice && (
        <div className="preparation-notice">
          <Check size={15} />
          {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {tab === "Overview" && (
        <>
          <div className="preparation-summary-grid">
            <section className="preparation-progress-card">
              <div className="prep-card-kicker">YOUR GOAL PROGRESS</div>
              <div className="prep-progress-line">
                <strong>{progress}%</strong>
                <span>
                  {totalDone} of {totalTarget} target units completed
                </span>
              </div>
              <div className="prep-progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
              <p>
                Small, consistent steps add up. Keep your goals realistic and
                update them as you go.
              </p>
            </section>
            <section className="preparation-mini-stat">
              <span className="prep-card-kicker">ACTIVE GOALS</span>
              <strong>{goals.length - completedGoals}</strong>
              <small>{completedGoals} completed</small>
            </section>
            <section className="preparation-mini-stat">
              <span className="prep-card-kicker">TOPICS IN PROGRESS</span>
              <strong>
                {topics.filter((item) => item.status === "Learning").length}
              </strong>
              <small>Across your learning areas</small>
            </section>
          </div>
          <div className="preparation-content-grid">
            <section className="preparation-panel">
              <div className="prep-panel-heading">
                <div>
                  <span className="panel-kicker">WHAT YOU'RE WORKING ON</span>
                  <h2>Current goals.</h2>
                </div>
                <button className="subtle-link" onClick={() => setTab("Goals")}>
                  All goals <ArrowUpRight size={14} />
                </button>
              </div>
              {activeGoals.length > 0 ? (
                activeGoals.map((item) => (
                  <GoalRow key={item.id} item={item} onChange={updateGoal} />
                ))
              ) : goals.length > 0 ? (
                <EmptyState text="All your goals are complete. Add another goal or view your completed goals." />
              ) : (
                <EmptyState text="Add a goal to give your preparation some direction." />
              )}
            </section>
            <section className="preparation-panel">
              <div className="prep-panel-heading">
                <div>
                  <span className="panel-kicker">
                    KEEP AN EYE ON YOUR LEARNING
                  </span>
                  <h2>Skills snapshot.</h2>
                </div>
                <button
                  className="subtle-link"
                  onClick={() => setTab("Topics & skills")}
                >
                  Update skills <ArrowUpRight size={14} />
                </button>
              </div>
              {skills.map((item) => (
                <div className="prep-skill-row" key={item.name}>
                  <span>{item.name}</span>
                  <select
                    aria-label={`Proficiency for ${item.name}`}
                    value={item.level}
                    onChange={(event) =>
                      updateSkill(item.name, event.target.value)
                    }
                  >
                    <option>Not started</option>
                    <option>Learning</option>
                    <option>Practising</option>
                    <option>Comfortable</option>
                    <option>Confident</option>
                  </select>
                </div>
              ))}
            </section>
          </div>
        </>
      )}

      {tab === "Goals" && (
        <section className="preparation-panel prep-full-panel">
          <div className="prep-panel-heading">
            <div>
              <span className="panel-kicker">PLAN, PRACTISE, REPEAT</span>
              <h2>Your learning goals.</h2>
            </div>
            <button
              className="button button-secondary"
              onClick={() => setShowGoalForm(true)}
            >
              <Plus size={15} /> Add goal
            </button>
          </div>
          {goals.length ? (
            goals.map((item) => (
              <GoalRow
                key={item.id}
                item={item}
                onChange={updateGoal}
                detailed
              />
            ))
          ) : (
            <EmptyState text="You haven't added any goals yet." />
          )}
        </section>
      )}

      {tab === "Topics & skills" && (
        <div className="preparation-content-grid">
          <section className="preparation-panel">
            <div className="prep-panel-heading">
              <div>
                <span className="panel-kicker">TOPIC CHECKLIST</span>
                <h2>Learning topics.</h2>
              </div>
              <button
                className="button button-secondary prep-add-button"
                type="button"
                onClick={() =>
                  document.getElementById("new-prep-topic")?.focus()
                }
              >
                <Plus size={14} /> Add topic
              </button>
            </div>
            <form className="prep-inline-add" onSubmit={addTopic}>
              <input
                id="new-prep-topic"
                value={topicDraft.name}
                onChange={(event) =>
                  setTopicDraft({ ...topicDraft, name: event.target.value })
                }
                placeholder="Add a topic, e.g. Arrays"
                maxLength={80}
                required
              />
              <select
                aria-label="Topic category"
                value={topicDraft.category}
                onChange={(event) =>
                  setTopicDraft({ ...topicDraft, category: event.target.value })
                }
              >
                <option>DSA</option>
                <option>Java</option>
                <option>Development</option>
                <option>Database</option>
                <option>Aptitude</option>
                <option>Other</option>
              </select>
              <button className="button button-primary" type="submit">
                Add
              </button>
            </form>
            {topics.map((item) => (
              <div className="prep-topic-row" key={item.name}>
                <div>
                  <strong>{item.name}</strong>
                  <small>{item.category}</small>
                </div>
                <select
                  aria-label={`Status for ${item.name}`}
                  value={item.status}
                  onChange={(event) =>
                    updateTopic(item.name, event.target.value)
                  }
                >
                  <option>Not started</option>
                  <option>Learning</option>
                  <option>Practising</option>
                  <option>Comfortable</option>
                </select>
              </div>
            ))}
          </section>
          <section className="preparation-panel">
            <div className="prep-panel-heading">
              <div>
                <span className="panel-kicker">YOUR SELF-ASSESSMENT</span>
                <h2>Skill proficiency.</h2>
              </div>
            </div>
            <form className="prep-inline-add" onSubmit={addSkill}>
              <input
                value={skillDraft.name}
                onChange={(event) =>
                  setSkillDraft({ ...skillDraft, name: event.target.value })
                }
                placeholder="Add a skill, e.g. Java"
                maxLength={80}
                required
              />
              <select
                aria-label="Initial skill level"
                value={skillDraft.level}
                onChange={(event) =>
                  setSkillDraft({ ...skillDraft, level: event.target.value })
                }
              >
                <option>Not started</option>
                <option>Learning</option>
                <option>Practising</option>
                <option>Comfortable</option>
                <option>Confident</option>
              </select>
              <button className="button button-primary" type="submit">
                Add
              </button>
            </form>
            {skills.map((item) => (
              <div className="prep-skill-row" key={item.name}>
                <span>{item.name}</span>
                <select
                  aria-label={`Proficiency for ${item.name}`}
                  value={item.level}
                  onChange={(event) =>
                    updateSkill(item.name, event.target.value)
                  }
                >
                  <option>Not started</option>
                  <option>Learning</option>
                  <option>Practising</option>
                  <option>Comfortable</option>
                  <option>Confident</option>
                </select>
              </div>
            ))}
            <p className="prep-footnote">
              Skill levels are self-assessed and can be updated whenever your
              confidence changes.
            </p>
          </section>
        </div>
      )}

      {tab === "Activity" && (
        <section className="preparation-panel prep-full-panel">
          <div className="prep-panel-heading">
            <div>
              <span className="panel-kicker">RECORDED BY PEERPREP</span>
              <h2>Platform activity.</h2>
            </div>
            <span className="prep-source-label">
              <Activity size={13} /> App-recorded
            </span>
          </div>
          <p className="prep-activity-intro">
            These entries are based on completed activities recorded in
            PeerPrep. Your manually updated goals and topic progress are tracked
            separately.
          </p>
          {activity.length ? (
            activity.map((item) => (
              <div className="prep-activity-row" key={item.id}>
                <span className="prep-activity-icon">
                  {item.type === "interview" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <BookOpen size={16} />
                  )}
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </div>
                <time>{todayLabel(item.date)}</time>
              </div>
            ))
          ) : (
            <EmptyState text="Your completed interviews, study sessions and preparation updates will appear here." />
          )}
        </section>
      )}

      {showGoalForm && (
        <div
          className="prep-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowGoalForm(false);
          }}
        >
          <form className="prep-modal" onSubmit={addGoal}>
            <div className="prep-modal-heading">
              <div>
                <span className="panel-kicker">SET A CLEAR TARGET</span>
                <h2>Add a preparation goal</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowGoalForm(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <label>
              Goal description
              <input
                required
                maxLength={100}
                value={goal.title}
                onChange={(event) =>
                  setGoal({ ...goal, title: event.target.value })
                }
                placeholder="e.g. Solve 10 array problems"
              />
            </label>
            <div className="prep-form-row">
              <label>
                Learning area
                <select
                  value={goal.category}
                  onChange={(event) =>
                    setGoal({ ...goal, category: event.target.value })
                  }
                >
                  <option>DSA</option>
                  <option>Java</option>
                  <option>Development</option>
                  <option>Database</option>
                  <option>Aptitude</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Target units
                <input
                  type="number"
                  min="1"
                  max="1000"
                  required
                  value={goal.target}
                  onChange={(event) =>
                    setGoal({ ...goal, target: event.target.value })
                  }
                  placeholder="e.g. 10"
                />
              </label>
            </div>
            <label>
              Target date <span className="prep-optional">(optional)</span>
              <input
                type="date"
                value={goal.dueDate}
                onChange={(event) =>
                  setGoal({ ...goal, dueDate: event.target.value })
                }
              />
            </label>
            <div className="prep-modal-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setShowGoalForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="button button-primary">
                Save goal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function GoalRow({ item, onChange, detailed = false }) {
  const done = Number(item.completed) >= Number(item.target);
  const percent = Math.min(
    100,
    Math.round(
      (Number(item.completed) / Math.max(1, Number(item.target))) * 100,
    ),
  );
  return (
    <div className={`prep-goal-row ${detailed ? "detailed" : ""}`}>
      <div className="prep-goal-main">
        <span className={`prep-goal-check ${done ? "complete" : ""}`}>
          {done ? <Check size={13} /> : <Target size={13} />}
        </span>
        <div className="prep-goal-copy">
          <strong>{item.title}</strong>
          <small>
            {item.category} · Due {todayLabel(item.dueDate)}
          </small>
        </div>
        <div className="prep-goal-count">
          <strong>
            {item.completed}/{item.target}
          </strong>
          <small>completed</small>
        </div>
      </div>
      <div className="prep-goal-progress">
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="prep-goal-controls">
        <span>{percent}% complete</span>
        <div>
          <button
            disabled={Number(item.completed) <= 0}
            onClick={() => onChange(item.id, -1)}
            aria-label="Decrease progress"
          >
            −
          </button>
          <button
            disabled={done}
            onClick={() => onChange(item.id, 1)}
            aria-label="Increase progress"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
function EmptyState({ text }) {
  return (
    <div className="prep-empty">
      <Circle size={20} />
      <p>{text}</p>
    </div>
  );
}
