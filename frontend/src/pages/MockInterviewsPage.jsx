import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Compass,
  GraduationCap,
  Leaf,
  Menu,
  Moon,
  Search,
  Settings2,
  ShieldCheck,
  Sun,
  Users,
  X,
  SlidersHorizontal,
  MapPin,
  Clock3,
  CheckCircle2,
  Send,
  Plus,
  CalendarClock,
  MessageSquareText,
  Star,
} from "lucide-react";
import { peers } from "../data/demoData.js";
import {
  getInterviewPracticePath,
  answerInterviewPracticePath,
} from "../services/api.js";

function MockInterviewsPage({
  connectionData,
  interviews,
  onCreate,
  onAccept,
  onDecline,
  onCancel,
  onComplete,
  onFeedback,
  preselectedPeerId,
  onClearPreselectedPeer,
}) {
  const [showComposer, setShowComposer] = useState(false);
  const [peerId, setPeerId] = useState(
    String(
      connectionData.connected[0]?.id || connectionData.connected[0] || "",
    ),
  );
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("DSA");
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const pad = (value) => String(value).padStart(2, "0");
    return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
  });
  const [time, setTime] = useState("16:00");
  const [duration, setDuration] = useState("45");
  const [feedbackId, setFeedbackId] = useState(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState("4");
  const [tab, setTab] = useState("upcoming");
  const [practiceStep, setPracticeStep] = useState(null);
  const [practiceLoading, setPracticeLoading] = useState(true);
  const [practiceBusy, setPracticeBusy] = useState(false);
  const [practiceError, setPracticeError] = useState("");

  const loadPracticePath = async () => {
    setPracticeLoading(true);
    setPracticeError("");
    try {
      const step = await getInterviewPracticePath();
      setPracticeStep(step);
    } catch (error) {
      setPracticeError(error.message || "Unable to load the practice guide.");
    } finally {
      setPracticeLoading(false);
    }
  };

  useEffect(() => {
    loadPracticePath();
  }, []);

  const answerPracticeQuestion = async (answer) => {
    if (!practiceStep?.node_id || practiceBusy) return;
    setPracticeBusy(true);
    setPracticeError("");
    try {
      const nextStep = await answerInterviewPracticePath({
        node_id: practiceStep.node_id,
        answer,
      });
      setPracticeStep(nextStep);
    } catch (error) {
      setPracticeError(
        error.message || "Unable to continue the practice guide.",
      );
    } finally {
      setPracticeBusy(false);
    }
  };
  const connectedPeers = connectionData.connected
    .map((entry) =>
      typeof entry === "object"
        ? {
            id: entry.id,
            name: entry.name || entry.full_name || "Student",
            initials:
              entry.initials ||
              (entry.name || entry.full_name || "Student")
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() || "")
                .join(""),
            tone: entry.tone || "sage",
          }
        : peers.find((peer) => peer.id === entry),
    )
    .filter(Boolean);
  useEffect(() => {
    if (!preselectedPeerId) return;
    const isStillConnected = connectionData.connected.some(
      (entry) =>
        Number(typeof entry === "object" ? entry.id : entry) ===
        Number(preselectedPeerId),
    );
    if (isStillConnected) {
      setPeerId(String(preselectedPeerId));
      setShowComposer(true);
    }
    onClearPreselectedPeer?.();
  }, [preselectedPeerId, connectionData.connected, onClearPreselectedPeer]);
  const peerFor = (id) =>
    interviews.find((item) => item.peerId === id)?.peer ||
    connectedPeers.find((peer) => peer.id === id) ||
    peers.find((peer) => peer.id === id);
  const incoming = interviews.filter(
    (item) => item.status === "pending" && item.direction === "incoming",
  );
  const outgoing = interviews.filter(
    (item) => item.status === "pending" && item.direction === "outgoing",
  );
  const upcoming = interviews.filter((item) => item.status === "scheduled");
  const completed = interviews.filter((item) => item.status === "completed");
  const declined = interviews.filter((item) =>
    ["declined", "cancelled"].includes(item.status),
  );
  const lists = { upcoming, incoming, outgoing, completed, declined };
  const current = lists[tab];
  const submitCreate = async (e) => {
    e.preventDefault();
    if (!peerId || !date || !time) return;
    try {
      await onCreate({
        peerId: Number(peerId),
        title: title.trim() || `${category} practice`,
        category,
        date,
        time,
        duration: Number(duration),
      });
      setShowComposer(false);
      setTitle("");
      toast.success("Interview invitation sent.");
    } catch (error) {
      toast.error(error.message || "Unable to schedule this interview.");
    }
  };
  const runAction = async (action, id, successMessage) => {
    try {
      await action(id);
      if (successMessage) toast.success(successMessage);
    } catch (error) {
      toast.error(error.message || "Unable to update this interview.");
    }
  };
  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      await onFeedback(feedbackId, {
        rating: Number(rating),
        comment: feedbackText.trim(),
      });
      setFeedbackId(null);
      setFeedbackText("");
      setRating("4");
      toast.success("Your feedback has been saved.");
    } catch (error) {
      toast.error(error.message || "Unable to save feedback.");
    }
  };
  const formatDate = (value) =>
    new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const statusLabel = (status) =>
    ({
      pending: "Awaiting response",
      scheduled: "Confirmed",
      completed: "Completed",
      declined: "Declined",
      cancelled: "Cancelled",
    })[status] || status;
  return (
    <div className="interviews-page">
      <div className="find-page-heading interviews-heading">
        <div>
          <div className="section-kicker">
            PRACTISE WITH YOUR LEARNING NETWORK{" "}
            <span>03 / MOCK INTERVIEWS</span>
          </div>
          <h1>
            Practice makes
            <br />
            <em>progress visible.</em>
          </h1>
          <p>
            Set up focused practice sessions with your accepted connections,
            then reflect on what you learned.
          </p>
        </div>
        <div className="find-heading-note">
          <span className="note-rule" />
          <span>
            Every session is a chance
            <br />
            to get a little better.
          </span>
        </div>
      </div>
      <section
        className="practice-path-panel"
        aria-labelledby="practice-path-title"
      >
        <div className="practice-path-intro">
          <span className="panel-kicker">A BETTER PLACE TO START</span>
          <h2 id="practice-path-title">Find your DSA practice direction.</h2>
          <p>
            Answer a few quick questions about your current comfort level.
            PeerPrep will suggest a useful next step.
          </p>
        </div>
        <div className="practice-path-content" aria-live="polite">
          {practiceLoading ? (
            <div className="practice-path-state">
              Loading your practice guide…
            </div>
          ) : practiceError ? (
            <div className="practice-path-state practice-path-error">
              <p>{practiceError}</p>
              <button
                className="connection-secondary"
                type="button"
                onClick={loadPracticePath}
              >
                Try again
              </button>
            </div>
          ) : practiceStep?.is_complete ? (
            <div className="practice-path-result">
              <span className="practice-path-result-label">
                YOUR SUGGESTED NEXT STEP
              </span>
              <h3>{practiceStep.recommendation}</h3>
              <p>{practiceStep.explanation}</p>
              <button
                className="connection-secondary"
                type="button"
                onClick={loadPracticePath}
              >
                Start again
              </button>
            </div>
          ) : practiceStep ? (
            <>
              <div className="practice-path-progress">
                <span>QUICK SELF-CHECK</span>
                <span>YES / NO</span>
              </div>
              <h3 className="practice-path-question">
                {practiceStep.question}
              </h3>
              <div className="practice-path-actions">
                <button
                  className="button button-primary"
                  type="button"
                  disabled={practiceBusy}
                  onClick={() => answerPracticeQuestion("yes")}
                >
                  Yes, I can
                </button>
                <button
                  className="connection-secondary"
                  type="button"
                  disabled={practiceBusy}
                  onClick={() => answerPracticeQuestion("no")}
                >
                  Not yet
                </button>
              </div>
            </>
          ) : null}
        </div>
      </section>
      <div className="interview-summary">
        <div>
          <span className="panel-kicker">UPCOMING</span>
          <strong>{upcoming.length.toString().padStart(2, "0")}</strong>
          <small>Confirmed sessions</small>
        </div>
        <div>
          <span className="panel-kicker">NEEDS YOUR RESPONSE</span>
          <strong>{incoming.length.toString().padStart(2, "0")}</strong>
          <small>Invitations received</small>
        </div>
        <div>
          <span className="panel-kicker">COMPLETED</span>
          <strong>{completed.length.toString().padStart(2, "0")}</strong>
          <small>Practice sessions</small>
        </div>
      </div>
      <div className="interviews-toolbar">
        <div>
          <span className="panel-kicker">YOUR PRACTICE SCHEDULE</span>
          <h2>Make time to practise.</h2>
        </div>
        <button
          className="button button-primary"
          onClick={() => setShowComposer(true)}
          disabled={!connectedPeers.length}
        >
          <Plus size={16} /> Schedule an interview
        </button>
      </div>
      <div
        className="interview-tabs"
        role="tablist"
        aria-label="Interview categories"
      >
        {[
          ["upcoming", "Upcoming", upcoming.length],
          ["incoming", "Received", incoming.length],
          ["outgoing", "Sent", outgoing.length],
          ["completed", "Completed", completed.length],
          ["declined", "Past / cancelled", declined.length],
        ].map(([key, label, count]) => (
          <button
            key={key}
            className={tab === key ? "active" : ""}
            onClick={() => setTab(key)}
          >
            {label}
            <span>{count}</span>
          </button>
        ))}
      </div>
      <section className="interview-list">
        <div className="interview-list-head">
          <div>
            <span className="panel-kicker">
              {tab === "upcoming"
                ? "CONFIRMED SESSIONS"
                : tab === "incoming"
                  ? "INVITATIONS FOR YOU"
                  : tab === "outgoing"
                    ? "WAITING FOR A RESPONSE"
                    : tab === "completed"
                      ? "YOUR PRACTICE HISTORY"
                      : "OTHER SESSION ACTIVITY"}
            </span>
            <h2>
              {tab === "upcoming"
                ? "Coming up"
                : tab === "incoming"
                  ? "Review invitations"
                  : tab === "outgoing"
                    ? "Sent invitations"
                    : tab === "completed"
                      ? "Completed interviews"
                      : "Past invitations"}
            </h2>
          </div>
          <span className="results-count">{current.length} SESSIONS</span>
        </div>
        {current.length ? (
          current
            .slice()
            .sort((a, b) =>
              `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
            )
            .map((item) => {
              const peer = peerFor(item.peerId);
              if (!peer) return null;
              return (
                <article className="interview-row" key={item.id}>
                  <div
                    className={`avatar avatar-${peer.tone} interview-avatar`}
                  >
                    {peer.initials}
                  </div>
                  <div className="interview-main">
                    <div className="interview-title-line">
                      <h3>{item.title}</h3>
                      <span
                        className={`interview-status status-${item.status}`}
                      >
                        {statusLabel(item.status)}
                      </span>
                    </div>
                    <p>
                      {peer.name} · {item.category}
                    </p>
                    <div className="interview-meta">
                      <span>
                        <CalendarDays size={14} />
                        {formatDate(item.date)}
                      </span>
                      <span>
                        <Clock3 size={14} />
                        {item.time}
                      </span>
                      <span>{item.duration} minutes</span>
                    </div>
                    {item.feedback && (
                      <p className="interview-feedback">
                        <Star size={13} /> Your feedback: {item.feedback.rating}
                        /5 · {item.feedback.comment || "No written note"}
                      </p>
                    )}
                  </div>
                  <div className="interview-actions">
                    {item.status === "pending" &&
                      item.direction === "incoming" && (
                        <>
                          <button
                            className="request-button"
                            onClick={() =>
                              runAction(
                                onAccept,
                                item.id,
                                "Interview accepted.",
                              )
                            }
                          >
                            <Check size={15} /> Accept
                          </button>
                          <button
                            className="connection-secondary"
                            onClick={() =>
                              runAction(
                                onDecline,
                                item.id,
                                "Invitation declined.",
                              )
                            }
                          >
                            Decline
                          </button>
                        </>
                      )}
                    {item.status === "pending" &&
                      item.direction === "outgoing" && (
                        <button
                          className="connection-secondary"
                          onClick={() =>
                            runAction(onCancel, item.id, "Interview cancelled.")
                          }
                        >
                          Cancel invitation
                        </button>
                      )}
                    {item.status === "scheduled" && (
                      <>
                        <button
                          className="request-button"
                          onClick={() =>
                            runAction(
                              onComplete,
                              item.id,
                              "Interview marked completed.",
                            )
                          }
                        >
                          Mark completed
                        </button>
                        <button
                          className="connection-secondary"
                          onClick={() =>
                            runAction(onCancel, item.id, "Interview cancelled.")
                          }
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {item.status === "completed" && !item.feedback && (
                      <button
                        className="request-button"
                        onClick={() => setFeedbackId(item.id)}
                      >
                        Add feedback
                      </button>
                    )}
                    {item.status === "completed" && item.feedback && (
                      <span className="feedback-saved">Feedback saved</span>
                    )}
                  </div>
                  {feedbackId === item.id && (
                    <form
                      className="interview-feedback-form"
                      onSubmit={submitFeedback}
                    >
                      <label>
                        Rating
                        <select
                          value={rating}
                          onChange={(e) => setRating(e.target.value)}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} / 5
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="feedback-comment">
                        Session reflection
                        <textarea
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          placeholder="What went well, and what could improve?"
                          rows="2"
                        />
                      </label>
                      <button className="button button-primary" type="submit">
                        Save feedback
                      </button>
                      <button
                        className="connection-secondary"
                        type="button"
                        onClick={() => setFeedbackId(null)}
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </article>
              );
            })
        ) : (
          <div className="interview-empty">
            <CalendarClock size={25} />
            <strong>
              {tab === "upcoming"
                ? "Nothing scheduled just yet."
                : tab === "incoming"
                  ? "No invitations waiting for you."
                  : tab === "outgoing"
                    ? "No invitations awaiting a response."
                    : tab === "completed"
                      ? "Your completed sessions will appear here."
                      : "No past invitations to show."}
            </strong>
            <p>
              {tab === "upcoming"
                ? "Choose an accepted connection and set up a focused practice session."
                : "Your interview activity will appear here when there is an update."}
            </p>
            {tab === "upcoming" && (
              <button
                className="text-link-button"
                onClick={() => setShowComposer(true)}
                disabled={!connectedPeers.length}
              >
                Schedule your first interview <ArrowUpRight size={14} />
              </button>
            )}
          </div>
        )}
      </section>
      <div className="interview-footnote">
        MOCK INTERVIEWS CAN ONLY BE SCHEDULED WITH ACCEPTED CONNECTIONS.
        SESSIONS TAKE PLACE OUTSIDE PEERPREP.
      </div>
      {showComposer && (
        <div
          className="profile-detail-backdrop"
          onClick={() => setShowComposer(false)}
        >
          <section
            className="interview-composer"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="profile-close"
              onClick={() => setShowComposer(false)}
              aria-label="Close scheduler"
            >
              <X size={18} />
            </button>
            <span className="panel-kicker">PLAN A PRACTICE SESSION</span>
            <h2>Schedule a mock interview.</h2>
            <p>
              Choose an accepted connection and agree on a time to practise
              together.
            </p>
            <form onSubmit={submitCreate}>
              <label>
                Learning partner
                <select
                  value={peerId}
                  onChange={(e) => setPeerId(e.target.value)}
                  required
                >
                  {connectedPeers.map((peer) => (
                    <option key={peer.id} value={peer.id}>
                      {peer.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Interview title
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Java technical practice"
                />
              </label>
              <label>
                Category
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>DSA</option>
                  <option>Technical</option>
                  <option>Development</option>
                  <option>Aptitude</option>
                  <option>HR</option>
                </select>
              </label>
              <div className="composer-two-col">
                <label>
                  Date
                  <input
                    type="date"
                    value={date}
                    min={(() => {
                      const now = new Date();
                      const pad = (value) => String(value).padStart(2, "0");
                      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
                    })()}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Time
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </label>
              </div>
              <label>
                Duration
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                </select>
              </label>
              <div className="composer-actions">
                <button className="button button-primary" type="submit">
                  Send interview invitation <ArrowUpRight size={15} />
                </button>
                <button
                  className="connection-secondary"
                  type="button"
                  onClick={() => setShowComposer(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default MockInterviewsPage;
