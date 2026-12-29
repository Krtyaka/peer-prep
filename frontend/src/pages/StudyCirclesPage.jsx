import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import "./StudyCirclesPolish.css";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  LockKeyhole,
  Plus,
  Pencil,
  Trash2,
  Search,
  Users,
  X,
} from "lucide-react";

const emptyForm = {
  name: "",
  topic: "",
  description: "",
  privacy: "public",
  capacity: "10",
};
const dateLabel = (value) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date to be decided";

export default function StudyCirclesPage({
  circles,
  onCreate,
  onJoin,
  onRequest,
  onCancelRequest,
  onLeave,
  onApprove,
  onReject,
  onAddSession,
  onCompleteSession,
  onDeleteCircle,
  onUpdateCircle,
  onDeleteSession,
}) {
  const [tab, setTab] = useState("Discover");
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [sessionFor, setSessionFor] = useState(null);
  const [session, setSession] = useState({
    title: "",
    date: "",
    time: "17:00",
    duration: "60",
  });
  const [confirmAction, setConfirmAction] = useState(null);
  const [expandedMembersId, setExpandedMembersId] = useState(null);
  const myCircles = circles.filter((c) => c.members.includes("you"));
  const visible = useMemo(
    () =>
      circles.filter((c) =>
        `${c.name} ${c.topic} ${c.description}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [circles, query],
  );
  const filtered =
    tab === "My circles"
      ? visible.filter((c) => c.members.includes("you"))
      : tab === "Requests"
        ? visible.filter(
            (c) => c.requests.includes("you") || c.creator === "you",
          )
        : visible;

  const submitCircle = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.topic.trim()) return;
    const details = {
      ...form,
      name: form.name.trim(),
      topic: form.topic.trim(),
      description: form.description.trim(),
      capacity: Math.max(2, Math.min(50, Number(form.capacity) || 10)),
    };
    if (editingId !== null) {
      onUpdateCircle?.(editingId, details);
      toast.success("Circle details updated.");
    } else {
      onCreate(details);
      setTab("My circles");
      toast.success("Your study circle has been created.");
    }
    setEditingId(null);
    setForm(emptyForm);
    setShowCreate(false);
  };
  const submitSession = (e) => {
    e.preventDefault();
    if (!session.title.trim() || !session.date || !session.time) return;
    onAddSession(sessionFor, {
      ...session,
      duration: Number(session.duration) || 60,
    });
    setSessionFor(null);
    setSession({ title: "", date: "", time: "17:00", duration: "60" });
    toast.success("Study session added to the circle.");
  };

  return (
    <div className="circles-page">
      <div className="circles-heading">
        <div>
          <div className="section-kicker">
            LEARN WITH A LITTLE COMPANY <span>COMMUNITY</span>
          </div>
          <h1>Study circles.</h1>
          <p>
            Find a group that keeps you curious, consistent and moving forward.
          </p>
        </div>
        <button
          className="button button-primary"
          onClick={() => setShowCreate(true)}
        >
          <Plus size={16} /> Create a circle
        </button>
      </div>
      <div className="circles-toolbar">
        <div className="circles-tabs">
          {["Discover", "My circles", "Requests"].map((item) => (
            <button
              key={item}
              className={tab === item ? "active" : ""}
              onClick={() => setTab(item)}
            >
              {item}
              {item === "My circles" && <span>{myCircles.length}</span>}
            </button>
          ))}
        </div>
        <label className="circles-search">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics or circles"
          />
        </label>
      </div>
      {filtered.length === 0 ? (
        <div className="circles-empty">
          <BookOpen size={25} />
          <h3>
            {tab === "My circles"
              ? "You haven't joined a circle yet."
              : "No circles found."}
          </h3>
          <p>
            {tab === "My circles"
              ? "Explore the community and join a group that fits your goals."
              : "Try another search or create a new study circle."}
          </p>
          <button
            className="button button-secondary"
            onClick={() => {
              setTab("Discover");
              setQuery("");
            }}
          >
            Explore circles
          </button>
        </div>
      ) : (
        <div className="circles-grid">
          {filtered.map((circle) => {
            const joined = circle.members.includes("you");
            const requested = circle.requests.includes("you");
            const isCreator = circle.creator === "you";
            return (
              <article className="circle-card" key={circle.id}>
                <div className="circle-card-top">
                  <span className="circle-topic">{circle.topic}</span>
                  <span className={`circle-privacy ${circle.privacy}`}>
                    {circle.privacy === "private" ? (
                      <LockKeyhole size={12} />
                    ) : (
                      <Users size={12} />
                    )}{" "}
                    {circle.privacy}
                  </span>
                </div>
                <h2>{circle.name}</h2>
                <p className="circle-description">{circle.description}</p>
                <div className="circle-meta">
                  <span>
                    <Users size={14} />
                    {circle.memberCount ?? circle.members.length}/
                    {circle.capacity} members
                  </span>
                  <span>
                    <CalendarDays size={14} />
                    {circle.sessionCount ?? circle.sessions.length} sessions
                  </span>
                </div>
                {(circle.privacy === "public" || joined) && (
                  <div style={{ marginTop: 12, marginBottom: 4 }}>
                    <button
                      type="button"
                      className="circle-action-button"
                      aria-expanded={expandedMembersId === circle.id}
                      onClick={() =>
                        setExpandedMembersId((current) =>
                          current === circle.id ? null : circle.id,
                        )
                      }
                      style={{ paddingLeft: 0 }}
                    >
                      <Users size={14} />
                      <span>
                        {expandedMembersId === circle.id
                          ? "Hide members"
                          : "View members"}
                      </span>
                    </button>
                    {expandedMembersId === circle.id && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "12px 14px",
                          border: "1px solid var(--border, #e5e7eb)",
                          borderRadius: 10,
                          background:
                            "var(--surface-muted, rgba(120, 130, 120, 0.06))",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 12,
                            marginBottom: 10,
                          }}
                        >
                          <strong style={{ fontSize: 13 }}>
                            Circle members
                          </strong>
                          <span style={{ fontSize: 12, opacity: 0.7 }}>
                            {circle.memberCount ?? circle.members.length} of{" "}
                            {circle.capacity}
                          </span>
                        </div>
                        <div style={{ display: "grid", gap: 9 }}>
                          {circle.members.map((member, index) => {
                            const name = member === "you" ? "You" : member;
                            const initials = name
                              .split(/\s+/)
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((part) => part[0])
                              .join("")
                              .toUpperCase();
                            const isCircleCreator =
                              member === circle.creator ||
                              (member === "you" && circle.creator === "you");
                            return (
                              <div
                                key={`${circle.id}-${member}-${index}`}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                  minWidth: 0,
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: 30,
                                    height: 30,
                                    flex: "0 0 30px",
                                    display: "grid",
                                    placeItems: "center",
                                    borderRadius: "50%",
                                    background: "var(--accent-soft, #e7eee8)",
                                    color: "var(--text-primary, #315b48)",
                                    fontSize: 11,
                                    fontWeight: 700,
                                  }}
                                >
                                  {initials || "S"}
                                </span>
                                <span
                                  style={{
                                    minWidth: 0,
                                    flex: 1,
                                    fontSize: 13,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {name}
                                </span>
                                {isCircleCreator && (
                                  <span
                                    style={{
                                      fontSize: 10,
                                      fontWeight: 600,
                                      letterSpacing: "0.03em",
                                      opacity: 0.72,
                                    }}
                                  >
                                    CREATOR
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div className="circle-card-footer">
                  {joined ? (
                    <>
                      <span className="circle-member-state">
                        <Check size={14} /> Joined
                      </span>
                      <div className="circle-actions">
                        {isCreator && (
                          <>
                            <button
                              className="circle-action-button"
                              onClick={() => {
                                setEditingId(circle.id);
                                setForm({
                                  name: circle.name,
                                  topic: circle.topic,
                                  description: circle.description || "",
                                  privacy: circle.privacy,
                                  capacity: String(circle.capacity),
                                });
                                setShowCreate(true);
                              }}
                            >
                              <Pencil size={14} /> <span>Edit details</span>
                            </button>
                            <button
                              className="circle-action-button"
                              onClick={() => setSessionFor(circle.id)}
                            >
                              <CalendarDays size={14} />{" "}
                              <span>Add session</span>
                            </button>
                            <button
                              className="circle-action-button danger"
                              onClick={() =>
                                setConfirmAction({
                                  title: "Delete this study circle?",
                                  message: `“${circle.name}” and all its sessions will be permanently deleted. This action cannot be undone.`,
                                  confirmLabel: "Delete circle",
                                  action: () => {
                                    onDeleteCircle?.(circle.id);
                                    toast.success("Study circle deleted.");
                                  },
                                })
                              }
                            >
                              <Trash2 size={14} /> <span>Delete</span>
                            </button>
                          </>
                        )}
                        <button
                          className="circle-action-button muted"
                          onClick={() => {
                            const message =
                              isCreator && circle.members.length === 1
                                ? `You are the only member. Leaving will permanently delete “${circle.name}” and its sessions.`
                                : isCreator
                                  ? `You are the creator. Ownership will transfer to another member before you leave “${circle.name}”.`
                                  : `You will leave “${circle.name}”.`;
                            setConfirmAction({
                              title:
                                isCreator && circle.members.length === 1
                                  ? "Leave and delete circle?"
                                  : "Leave this circle?",
                              message: `${message} Do you want to continue?`,
                              confirmLabel: "Leave circle",
                              action: () => {
                                onLeave(circle.id);
                                toast.success(
                                  isCreator && circle.members.length === 1
                                    ? "Your empty circle was deleted."
                                    : "You left the study circle.",
                                );
                              },
                            });
                          }}
                        >
                          <span>Leave</span>
                        </button>
                      </div>
                    </>
                  ) : requested ? (
                    <>
                      <span className="circle-pending">Request pending</span>
                      <button
                        className="circle-text-button muted"
                        onClick={() => {
                          onCancelRequest(circle.id);
                          toast("Membership request cancelled.");
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : circle.privacy === "public" ? (
                    <button
                      className="button button-secondary circle-join"
                      disabled={
                        (circle.memberCount ?? circle.members.length) >=
                        circle.capacity
                      }
                      onClick={() => {
                        onJoin(circle.id);
                        toast.success("You joined the study circle.");
                      }}
                    >
                      {(circle.memberCount ?? circle.members.length) >=
                      circle.capacity
                        ? "Full"
                        : "Join circle"}
                      <ArrowUpRight size={14} />
                    </button>
                  ) : (
                    <button
                      className="button button-secondary circle-join"
                      disabled={
                        (circle.memberCount ?? circle.members.length) >=
                        circle.capacity
                      }
                      onClick={() => {
                        onRequest(circle.id);
                        toast.success("Membership request sent.");
                      }}
                    >
                      {(circle.memberCount ?? circle.members.length) >=
                      circle.capacity
                        ? "Full"
                        : "Request to join"}
                      <ArrowUpRight size={14} />
                    </button>
                  )}
                </div>
                {isCreator && circle.requests.length > 0 && (
                  <div className="circle-approvals">
                    <strong>Membership requests</strong>
                    {circle.requests.map((name) => {
                      const request = circle.requestRecords?.find(
                        (item) => item.name === name,
                      );
                      return (
                        <div key={request?.id || name}>
                          <span>{name === "you" ? "You" : name}</span>
                          <span>
                            <button
                              onClick={() => {
                                onApprove(circle.id, request?.id);
                                toast.success("Membership request approved.");
                              }}
                              aria-label={`Approve ${name}`}
                            >
                              <Check size={14} />
                            </button>
                            <button
                              onClick={() => {
                                onReject(circle.id, request?.id);
                                toast("Membership request declined.");
                              }}
                              aria-label={`Reject ${name}`}
                            >
                              <X size={14} />
                            </button>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                {circle.sessions.length > 0 && (
                  <div className="circle-next-session">
                    <span>STUDY SESSIONS</span>
                    {circle.sessions.map((item) => (
                      <div className="circle-session-item" key={item.id}>
                        <div className="circle-session-heading">
                          <strong>{item.title}</strong>
                          {item.completed ? (
                            <span className="circle-session-complete">
                              <Check size={13} /> Completed
                            </span>
                          ) : (
                            <span className="circle-session-upcoming">
                              Upcoming
                            </span>
                          )}
                        </div>
                        <div className="circle-session-details">
                          <span>
                            <CalendarDays size={13} /> {dateLabel(item.date)}
                          </span>
                          <span>
                            <Clock3 size={13} /> {item.time}
                          </span>
                          <span>{item.duration || 60} min</span>
                        </div>
                        {item.completed ? (
                          <span className="circle-session-recorded">
                            Recorded in My Preparation
                          </span>
                        ) : isCreator ? (
                          <button
                            className="circle-text-button"
                            onClick={() => {
                              onCompleteSession?.(circle.id, item.id);
                              toast.success("Session marked as completed.");
                            }}
                          >
                            Mark completed
                          </button>
                        ) : null}
                        {isCreator && (
                          <button
                            className="circle-session-delete"
                            onClick={() =>
                              setConfirmAction({
                                title: "Delete this session?",
                                message: `“${item.title}” will be removed from this circle.`,
                                confirmLabel: "Delete session",
                                action: () => {
                                  onDeleteSession?.(circle.id, item.id);
                                  toast.success("Study session deleted.");
                                },
                              })
                            }
                          >
                            <Trash2 size={13} /> Delete session
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      {showCreate && (
        <div
          className="circle-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowCreate(false);
          }}
        >
          <form className="circle-modal" onSubmit={submitCircle}>
            <div className="circle-modal-heading">
              <div>
                <span className="panel-kicker">BRING PEOPLE TOGETHER</span>
                <h2>
                  {editingId !== null
                    ? "Edit study circle"
                    : "Create a study circle"}
                </h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => {
                  setShowCreate(false);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <label>
              Circle name
              <input
                required
                maxLength={60}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. DSA practice group"
              />
            </label>
            <label>
              Topic or focus
              <input
                required
                maxLength={60}
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="e.g. Data Structures & Algorithms"
              />
            </label>
            <label>
              Description
              <textarea
                rows="3"
                maxLength={220}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="What will members learn or work on together?"
              />
            </label>
            <div className="circle-form-row">
              <label>
                Visibility
                <select
                  value={form.privacy}
                  onChange={(e) =>
                    setForm({ ...form, privacy: e.target.value })
                  }
                >
                  <option value="public">Public — anyone can join</option>
                  <option value="private">Private — approval required</option>
                </select>
              </label>
              <label>
                Member limit
                <input
                  type="number"
                  min="2"
                  max="50"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="circle-modal-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setShowCreate(false);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
              <button type="submit" className="button button-primary">
                {editingId !== null ? "Save changes" : "Create circle"}{" "}
                <ArrowUpRight size={14} />
              </button>
            </div>
          </form>
        </div>
      )}
      {confirmAction && (
        <div
          className="circle-modal-backdrop circle-confirm-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConfirmAction(null);
          }}
        >
          <section
            className="circle-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="circle-confirm-title"
          >
            <div className="circle-confirm-icon">
              <Trash2 size={18} />
            </div>
            <h2 id="circle-confirm-title">{confirmAction.title}</h2>
            <p>{confirmAction.message}</p>
            <div className="circle-modal-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button circle-danger-button"
                onClick={() => {
                  confirmAction.action();
                  setConfirmAction(null);
                }}
              >
                {confirmAction.confirmLabel || "Confirm"}
              </button>
            </div>
          </section>
        </div>
      )}
      {sessionFor !== null && (
        <div
          className="circle-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSessionFor(null);
          }}
        >
          <form className="circle-modal" onSubmit={submitSession}>
            <div className="circle-modal-heading">
              <div>
                <span className="panel-kicker">PLAN A SHARED SESSION</span>
                <h2>Add a study session</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSessionFor(null)}
              >
                <X size={18} />
              </button>
            </div>
            <label>
              Session title
              <input
                required
                value={session.title}
                onChange={(e) =>
                  setSession({ ...session, title: e.target.value })
                }
                placeholder="e.g. Graphs practice"
              />
            </label>
            <div className="circle-form-row">
              <label>
                Date
                <input
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={session.date}
                  onChange={(e) =>
                    setSession({ ...session, date: e.target.value })
                  }
                />
              </label>
              <label>
                Time
                <input
                  type="time"
                  required
                  value={session.time}
                  onChange={(e) =>
                    setSession({ ...session, time: e.target.value })
                  }
                />
              </label>
            </div>
            <label>
              Duration
              <select
                value={session.duration}
                onChange={(e) =>
                  setSession({ ...session, duration: e.target.value })
                }
              >
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </select>
            </label>
            <div className="circle-modal-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setSessionFor(null)}
              >
                Cancel
              </button>
              <button type="submit" className="button button-primary">
                Save session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
