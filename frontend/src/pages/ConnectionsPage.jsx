import React, { useState } from "react";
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

function ConnectionsPage({
  connectionData,
  onAccept,
  onDecline,
  onCancel,
  onRemove,
  onScheduleInterview,
}) {
  const [tab, setTab] = useState("incoming");
  const [query, setQuery] = useState("");
  const incoming = connectionData.incoming || [];
  const outgoing = connectionData.outgoing || [];
  const connected = connectionData.connected || [];
  const lists = { incoming, outgoing, connected };
  const current = lists[tab].filter((peer) =>
    `${peer.name} ${peer.role} ${peer.strength} ${peer.college}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const title =
    tab === "incoming"
      ? "Requests sent to you"
      : tab === "outgoing"
        ? "Requests you have sent"
        : "Your learning partners";
  const subtitle =
    tab === "incoming"
      ? "Review students who would like to connect and prepare together."
      : tab === "outgoing"
        ? "Keep track of connection requests waiting for a response."
        : "Students you are connected with and can invite to collaborative activities.";
  return (
    <div className="connections-page">
      <div className="find-page-heading connections-heading">
        <div>
          <div className="section-kicker">
            YOUR LEARNING NETWORK <span>02 / CONNECTIONS</span>
          </div>
          <h1>
            Good connections,
            <br />
            <em>shared progress.</em>
          </h1>
          <p>
            Manage your requests and keep the people you learn with close at
            hand.
          </p>
        </div>
        <div className="find-heading-note">
          <span className="note-rule" />
          <span>
            Every good partnership
            <br />
            starts with a hello.
          </span>
        </div>
      </div>
      <div className="connection-summary">
        <div>
          <span className="panel-kicker">YOUR NETWORK</span>
          <strong>{connected.length.toString().padStart(2, "0")}</strong>
          <small>Accepted connections</small>
        </div>
        <div>
          <span className="panel-kicker">AWAITING YOUR RESPONSE</span>
          <strong>{incoming.length.toString().padStart(2, "0")}</strong>
          <small>Incoming requests</small>
        </div>
        <div>
          <span className="panel-kicker">AWAITING A RESPONSE</span>
          <strong>{outgoing.length.toString().padStart(2, "0")}</strong>
          <small>Sent requests</small>
        </div>
      </div>
      <div className="connections-toolbar">
        <div
          className="connection-tabs"
          role="tablist"
          aria-label="Connection categories"
        >
          <button
            className={tab === "incoming" ? "active" : ""}
            onClick={() => setTab("incoming")}
          >
            Received <span>{incoming.length}</span>
          </button>
          <button
            className={tab === "outgoing" ? "active" : ""}
            onClick={() => setTab("outgoing")}
          >
            Sent <span>{outgoing.length}</span>
          </button>
          <button
            className={tab === "connected" ? "active" : ""}
            onClick={() => setTab("connected")}
          >
            Connected <span>{connected.length}</span>
          </button>
        </div>
        <label className="find-search connection-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your connections"
          />
        </label>
      </div>
      <section className="connections-list">
        <div className="connections-list-heading">
          <div>
            <span className="panel-kicker">
              {tab === "incoming"
                ? "NEW CONNECTIONS"
                : tab === "outgoing"
                  ? "REQUEST ACTIVITY"
                  : "YOUR PEOPLE"}
            </span>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <span className="results-count">
            {current.length} {current.length === 1 ? "PERSON" : "PEOPLE"}
          </span>
        </div>
        {current.length ? (
          current.map((peer) => (
            <article className="connection-row" key={peer.id}>
              <div className={`avatar avatar-${peer.tone} connection-avatar`}>
                {peer.initials}
              </div>
              <div className="connection-person">
                <div className="connection-name">
                  <strong>{peer.name}</strong>
                  {tab === "connected" && (
                    <span className="connection-state">CONNECTED</span>
                  )}
                </div>
                <p>
                  {peer.role || "Student"} ·{" "}
                  {peer.college || "University not specified"}
                </p>
                <div className="skill-tags">
                  {(peer.skills || []).slice(0, 3).map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
              <div className="connection-strength">
                <span>CAN HELP WITH</span>
                <strong>{peer.strength || "Profile not completed"}</strong>
                <small>
                  Looking to learn: {peer.learning || "Not specified"}
                </small>
              </div>
              <div className="connection-actions">
                {tab === "incoming" ? (
                  <>
                    <button
                      className="request-button"
                      onClick={() => onAccept(peer.requestId)}
                    >
                      <Check size={15} /> Accept
                    </button>
                    <button
                      className="connection-secondary"
                      onClick={() => onDecline(peer.requestId)}
                    >
                      Decline
                    </button>
                  </>
                ) : tab === "outgoing" ? (
                  <>
                    <span className="pending-label">
                      <Clock3 size={14} /> Awaiting response
                    </span>
                    <button
                      className="connection-secondary"
                      onClick={() => onCancel(peer.requestId)}
                    >
                      Cancel request
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="request-button"
                      onClick={() => onScheduleInterview(peer.id)}
                    >
                      <CalendarDays size={15} /> Schedule interview
                    </button>
                    <button
                      className="connection-secondary"
                      onClick={() => onRemove(peer.id)}
                    >
                      Disconnect
                    </button>
                  </>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="connections-empty">
            <Users size={25} />
            <strong>
              {query
                ? "No matching people found"
                : tab === "incoming"
                  ? "No incoming requests"
                  : tab === "outgoing"
                    ? "No pending requests"
                    : "Your network is ready to grow"}
            </strong>
            <p>
              {query
                ? "Try a different name, skill or college."
                : tab === "connected"
                  ? "Find peers and send a connection request to start building your learning network."
                  : "When there is activity here, you will be able to manage it from this page."}
            </p>
          </div>
        )}
      </section>
      <div className="connections-footnote">
        CONNECTIONS ARE MUTUAL. ONLY ACCEPTED CONNECTIONS CAN ARRANGE MOCK
        INTERVIEWS.
      </div>
    </div>
  );
}

export default ConnectionsPage;
