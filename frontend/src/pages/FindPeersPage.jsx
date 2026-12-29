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

function FindPeersPage({
  query,
  setQuery,
  connectionData,
  onSendRequest,
  profile,
  peers = [],
}) {
  const [mode, setMode] = useState("exchange");
  const [role, setRole] = useState("All roles");
  const [availability, setAvailability] = useState("Any time");
  const [skill, setSkill] = useState("All skills");
  const [selected, setSelected] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [notice, setNotice] = useState("");

  const canonical = (value) => {
    const text = String(value).toLowerCase().trim();
    if (
      [
        "dsa",
        "data structures and algorithms",
        "data structures & algorithms",
      ].includes(text)
    )
      return "dsa";
    if (["js", "javascript"].includes(text)) return "javascript";
    if (["problem solving", "problem-solving"].includes(text))
      return "problem solving";
    return text;
  };
  const normalized = (items = []) =>
    items.flatMap((item) => String(item).split(",")).map(canonical);
  const overlaps = (left, right) =>
    left.some((item) =>
      right.some(
        (other) =>
          item === other || item.includes(other) || other.includes(item),
      ),
    );
  const scorePeer = (peer, selectedMode) => {
    const myStrengths = normalized(profile?.strengths);
    const myLearning = normalized(profile?.learning);
    const theirSkills = normalized(peer.skills);
    const theirLearning = normalized([peer.learning]);
    const sharedInterests = normalized(profile?.interests).filter((item) =>
      normalized(peer.interests).some(
        (other) => other.includes(item) || item.includes(other),
      ),
    ).length;
    const sharedAvailability =
      profile?.availability === peer.availability ||
      profile?.availability === "Flexible";
    if (selectedMode === "exchange") {
      const complementary = myLearning.filter((item) =>
        overlaps([item], theirSkills),
      ).length;
      const reciprocal = myStrengths.filter((item) =>
        overlaps([item], theirLearning),
      ).length;
      return Math.min(
        99,
        Math.round(
          48 +
            complementary * 12 +
            reciprocal * 9 +
            sharedInterests * 4 +
            (sharedAvailability ? 5 : 0),
        ),
      );
    }
    const sharedSkills = myStrengths.filter((item) =>
      overlaps([item], theirSkills),
    ).length;
    const sharedLearning = myLearning.filter((item) =>
      overlaps([item], theirLearning),
    ).length;
    return Math.min(
      99,
      Math.round(
        52 +
          sharedSkills * 5 +
          sharedLearning * 5 +
          sharedInterests * 6 +
          (sharedAvailability ? 5 : 0),
      ),
    );
  };

  const visiblePeers = peers
    .map((peer) => ({ ...peer, calculatedMatch: scorePeer(peer, mode) }))
    .filter((peer) => {
      const text =
        `${peer.name} ${peer.role} ${peer.college} ${peer.strength} ${peer.learning} ${peer.skills.join(" ")}`.toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      const matchesRole = role === "All roles" || peer.role === role;
      const matchesAvailability =
        availability === "Any time" || peer.availability === availability;
      const matchesSkill =
        skill === "All skills" ||
        peer.skills.some((item) =>
          item.toLowerCase().includes(skill.toLowerCase()),
        );
      return matchesQuery && matchesRole && matchesAvailability && matchesSkill;
    })
    .sort((a, b) => b.calculatedMatch - a.calculatedMatch);

  const sendRequest = async (peer) => {
    try {
      await onSendRequest(peer.id);
      setNotice(`Connection request sent to ${peer.name}.`);
    } catch (error) {
      setNotice(error.message || "Could not send connection request.");
    }
    window.setTimeout(() => setNotice(""), 3200);
  };
  const relationshipStatus = (peerId) =>
    connectionData.connected.some((item) => item.id === peerId)
      ? "connected"
      : connectionData.outgoing.some((item) => item.id === peerId)
        ? "pending"
        : null;

  return (
    <div className="find-page">
      <div className="find-page-heading">
        <div>
          <div className="section-kicker">
            YOUR NEXT GOOD CONNECTION <span>01 / DISCOVER</span>
          </div>
          <h1>
            Find people who <em>move you forward.</em>
          </h1>
          <p>
            Meet students who can share what they know, learn what you know, or
            prepare alongside you.
          </p>
        </div>
        <div className="find-heading-note">
          <span className="note-rule" />
          <span>
            Good partnerships start
            <br />
            with shared momentum.
          </span>
        </div>
      </div>

      <div className="matching-intro">
        <div className="matching-mode-copy">
          <span className="panel-kicker">CHOOSE HOW YOU WANT TO CONNECT</span>
          <h2>What are you looking for?</h2>
        </div>
        <div
          className="matching-tabs"
          role="tablist"
          aria-label="Peer matching mode"
        >
          <button
            className={mode === "exchange" ? "selected" : ""}
            onClick={() => setMode("exchange")}
            role="tab"
            aria-selected={mode === "exchange"}
          >
            <span className="mode-index">01</span>
            <span>
              <strong>Skill exchange</strong>
              <small>Teach what you know. Learn what you need.</small>
            </span>
          </button>
          <button
            className={mode === "preparation" ? "selected" : ""}
            onClick={() => setMode("preparation")}
            role="tab"
            aria-selected={mode === "preparation"}
          >
            <span className="mode-index">02</span>
            <span>
              <strong>Preparation partner</strong>
              <small>Find someone with similar placement goals.</small>
            </span>
          </button>
        </div>
      </div>

      <div className="find-toolbar">
        <label className="find-search">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, skill, college or role"
          />
          <span>⌘ K</span>
        </label>
        <button
          className={`filter-toggle ${showFilters ? "is-open" : ""}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={16} /> Filters{" "}
          <span>
            {[
              role !== "All roles",
              availability !== "Any time",
              skill !== "All skills",
            ].filter(Boolean).length || ""}
          </span>
        </button>
        <span className="results-count">{visiblePeers.length} STUDENTS</span>
      </div>
      {showFilters && (
        <div className="find-filters">
          <label>
            Career direction
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option>All roles</option>
              <option>Software Development</option>
              <option>Frontend Development</option>
              <option>Full Stack Development</option>
              <option>Data Science</option>
              <option>Product & UX</option>
            </select>
          </label>
          <label>
            Skill focus
            <select value={skill} onChange={(e) => setSkill(e.target.value)}>
              <option>All skills</option>
              <option>Java</option>
              <option>DSA</option>
              <option>React</option>
              <option>Python</option>
              <option>Node.js</option>
              <option>C++</option>
            </select>
          </label>
          <label>
            Availability
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <option>Any time</option>
              <option>Mornings</option>
              <option>Evenings</option>
              <option>Weekends</option>
            </select>
          </label>
          <button
            className="clear-filters"
            onClick={() => {
              setRole("All roles");
              setSkill("All skills");
              setAvailability("Any time");
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="find-results-layout">
        <section className="find-results" aria-label="Suggested students">
          <div className="results-heading">
            <span>
              {mode === "exchange"
                ? "COMPLEMENTARY SKILLS"
                : "SHARED DIRECTION"}
            </span>
            <span>ORDERED BY COMPATIBILITY</span>
          </div>
          {visiblePeers.length ? (
            visiblePeers.map((peer, index) => (
              <article
                className={`find-peer-row ${selected?.id === peer.id ? "peer-selected" : ""}`}
                key={peer.id}
              >
                <div className={`avatar avatar-${peer.tone} find-avatar`}>
                  {peer.initials}
                </div>
                <div className="find-peer-main">
                  <div className="find-peer-name">
                    <h3>{peer.name}</h3>
                    {index === 0 && (
                      <span className="top-match">A STRONG MATCH</span>
                    )}
                  </div>
                  <p>
                    {peer.role} <span>·</span> Class of {peer.year}
                  </p>
                  <div className="find-peer-meta">
                    <span>
                      <MapPin size={13} />
                      {peer.college}
                    </span>
                    <span>
                      <Clock3 size={13} />
                      {peer.availability}
                    </span>
                  </div>
                  <div className="skill-tags">
                    {peer.skills.slice(0, 3).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="find-match-score">
                  <strong>{peer.calculatedMatch}%</strong>
                  <span>{mode === "exchange" ? "skill fit" : "goal fit"}</span>
                </div>
                <div className="find-peer-actions">
                  <button
                    className="view-profile"
                    onClick={() =>
                      setSelected(selected?.id === peer.id ? null : peer)
                    }
                  >
                    {" "}
                    {selected?.id === peer.id
                      ? "Close profile"
                      : "View profile"}{" "}
                  </button>
                  <button
                    className={`request-button ${relationshipStatus(peer.id) ? "request-sent" : ""}`}
                    disabled={Boolean(relationshipStatus(peer.id))}
                    onClick={() => sendRequest(peer)}
                  >
                    {relationshipStatus(peer.id) === "connected" ? (
                      "Connected"
                    ) : relationshipStatus(peer.id) === "pending" ? (
                      "Request sent"
                    ) : (
                      <>
                        Connect <ArrowUpRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="no-results">
              <Search size={23} />
              <strong>No students found</strong>
              <p>Try another search or clear one of the filters.</p>
              <button
                className="clear-filters"
                onClick={() => {
                  setQuery("");
                  setRole("All roles");
                  setSkill("All skills");
                  setAvailability("Any time");
                }}
              >
                Clear search and filters
              </button>
            </div>
          )}
          <div className="results-endnote">
            MATCHES ARE ESTIMATED FROM PROFILE SKILLS, GOALS, INTERESTS AND
            AVAILABILITY.
          </div>
        </section>
        <aside className="find-side-note">
          <div className="side-note-number">A NOTE ON MATCHING</div>
          <h3>Good matches are about more than having the same skills.</h3>
          <p>
            {mode === "exchange"
              ? "We look for students whose strengths complement the areas you want to develop. A useful exchange goes both ways."
              : "We look for students working towards similar roles, interview goals and preparation routines."}
          </p>
          <div className="side-note-divider" />
          <div className="side-note-stat">
            <strong>{mode === "exchange" ? "35%" : "25%"}</strong>
            <span>
              {mode === "exchange"
                ? "weight given to complementary skills"
                : "weight given to shared placement goals"}
            </span>
          </div>
          <button
            className="text-link-button"
            onClick={() =>
              setMode(mode === "exchange" ? "preparation" : "exchange")
            }
          >
            Explore the other matching mode <ArrowUpRight size={14} />
          </button>
        </aside>
      </div>

      {selected && (
        <div
          className="profile-detail-backdrop"
          onClick={() => setSelected(null)}
        >
          <section
            className="profile-detail"
            onClick={(e) => e.stopPropagation()}
            aria-label={`${selected.name} profile`}
          >
            <button
              className="profile-close"
              onClick={() => setSelected(null)}
              aria-label="Close profile"
            >
              <X size={18} />
            </button>
            <div
              className={`avatar avatar-${selected.tone} profile-detail-avatar`}
            >
              {selected.initials}
            </div>
            <span className="panel-kicker">
              STUDENT PROFILE · CLASS OF {selected.year}
            </span>
            <h2>{selected.name}</h2>
            <p className="profile-role">
              {selected.role} · {selected.college}
            </p>
            <p className="profile-bio">{selected.bio}</p>
            <div className="profile-detail-section">
              <span>CAN HELP WITH</span>
              <div className="skill-tags">
                {selected.skills.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
            <div className="profile-detail-section">
              <span>LOOKING TO LEARN</span>
              <p>{selected.learning}</p>
            </div>
            <div className="profile-detail-section">
              <span>PREPARATION INTERESTS</span>
              <p>{selected.interests.join(" · ")}</p>
            </div>
            <button
              className="button button-primary profile-connect"
              disabled={Boolean(relationshipStatus(selected.id))}
              onClick={() => sendRequest(selected)}
            >
              {relationshipStatus(selected.id) === "connected"
                ? "Already connected"
                : relationshipStatus(selected.id) === "pending"
                  ? "Request already sent"
                  : "Send connection request"}{" "}
              <ArrowUpRight size={15} />
            </button>
          </section>
        </div>
      )}
      {notice && (
        <div className="connection-notice">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}
    </div>
  );
}

export default FindPeersPage;
