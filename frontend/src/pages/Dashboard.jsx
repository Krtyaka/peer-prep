import React, { useCallback, useEffect, useMemo, useState } from "react";
import { listNotifications, markNotificationRead, markAllNotificationsRead } from "../services/api.js";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BellRing,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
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
  UserSearch,
  UsersRound,
  CircleUserRound,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  UserRound,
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
import { Brand, ThemeButton } from "../components/Shared.jsx";
import "./DashboardDynamic.css";
import FindPeersPage from "./FindPeersPage.jsx";
import ConnectionsPage from "./ConnectionsPage.jsx";
import MockInterviewsPage from "./MockInterviewsPage.jsx";
import StudyCirclesPage from "./StudyCirclesPage.jsx";
import MyPreparationPage from "./MyPreparationPage.jsx";
import MyProfilePage from "./MyProfilePage.jsx";

function Dashboard({
  currentStudent,
  onSignOut,
  theme,
  onToggle,
  connectionData,
  onSendRequest,
  onAccept,
  onDecline,
  onCancel,
  onRemove,
  interviews,
  onCreateInterview,
  onAcceptInterview,
  onDeclineInterview,
  onCancelInterview,
  onCompleteInterview,
  onSaveInterviewFeedback,
  circles,
  onCreateCircle,
  onJoinCircle,
  onRequestCircle,
  onCancelCircleRequest,
  onLeaveCircle,
  onApproveCircleRequest,
  onRejectCircleRequest,
  onAddCircleSession,
  onCompleteCircleSession,
  onDeleteCircle,
  onUpdateCircle,
  onDeleteCircleSession,
  preparation,
  onUpdatePreparation,
  preparationActivity = [],
  profile,
  onUpdateProfile,
  peerDirectory = [],
}) {
  const [active, setActive] = useState("Overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [preselectedInterviewPeerId, setPreselectedInterviewPeerId] = useState(null);
  const nav = [
    { label: "Overview", icon: Compass },
    { label: "Find peers", icon: UserSearch },
    { label: "Connections", icon: UsersRound },
    { label: "Mock interviews", icon: CalendarDays },
    { label: "Study circles", icon: BookOpen },
  ];
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = (peerDirectory || [])
    .filter((peer) =>
      `${peer.name} ${peer.role || ""} ${peer.college || ""}`
        .toLowerCase()
        .includes(normalizedQuery),
    )
    .slice(0, 5);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const matches = [];
    const addMatches = (items, type, destination, getText) => {
      items.forEach((item) => {
        if (getText(item).toLowerCase().includes(normalizedQuery)) {
          matches.push({
            id: `${type}-${item.id}`,
            type,
            destination,
            title: item.name || item.title,
            subtitle: type === "peer" ? (item.college || item.role || "Student") : type,
          });
        }
      });
    };
    addMatches(peerDirectory || [], "peer", "Find peers", (item) =>
      `${item.name} ${item.role || ""} ${item.college || ""}`,
    );
    addMatches(connectionData?.connected || [], "connection", "Connections", (item) =>
      `${item.name} ${item.role || ""} ${item.college || ""}`,
    );
    addMatches(interviews || [], "interview", "Mock interviews", (item) =>
      `${item.title || ""} ${item.category || ""} ${item.peer?.name || ""}`,
    );
    addMatches(circles || [], "circle", "Study circles", (item) =>
      `${item.name || ""} ${item.topic || ""}`,
    );
    return matches.slice(0, 8);
  }, [normalizedQuery, peerDirectory, connectionData, interviews, circles]);

  const localDateKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const refreshNotifications = useCallback(async () => {
    if (!currentStudent?.id) return;
    try {
      const rows = await listNotifications();
      setNotifications(Array.isArray(rows) ? rows : []);
    } catch (error) {
      console.warn("Unable to refresh notifications:", error.message);
    }
  }, [currentStudent?.id]);

  useEffect(() => {
    refreshNotifications();
    const intervalId = window.setInterval(refreshNotifications, 5000);
    return () => window.clearInterval(intervalId);
  }, [refreshNotifications]);

  const unreadCount = notifications.filter((item) => !item.is_read).length;

  const markNotificationsRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((items) => items.map((item) => ({ ...item, is_read: true })));
    } catch (error) {
      console.warn("Unable to mark notifications as read:", error.message);
    }
  };

  const openNotification = async (item) => {
    setActive(item.destination || "Overview");
    setNotificationsOpen(false);
    if (!item.is_read) {
      try {
        await markNotificationRead(item.id);
        setNotifications((items) => items.map((notification) =>
          notification.id === item.id ? { ...notification, is_read: true } : notification,
        ));
      } catch (error) {
        console.warn("Unable to mark notification as read:", error.message);
      }
    }
  };

  const dashboardData = useMemo(() => {
    const completedProblems = (preparation?.goals || []).reduce(
      (total, goal) => total + (Number(goal.completed) || 0), 0,
    );
    const completedTopics = (preparation?.topics || []).filter((topic) =>
      ["comfortable", "completed", "mastered"].includes(String(topic.status || "").toLowerCase()),
    ).length;
    const completedInterviews = (interviews || []).filter((item) => item.status === "completed");
    const memberCircles = (circles || []).filter((circle) => (circle.members || []).includes("you"));
    const allSessions = memberCircles.flatMap((circle) =>
      (circle.sessions || []).map((session) => ({ ...session, circleName: circle.name, circleTopic: circle.topic })),
    );
    const personalStudyActivities = (preparationActivity || []).filter((item) => item.type === "study_circle");
    const today = new Date();
    const todayKey = localDateKey(today);
    const upcomingInterviews = (interviews || [])
      .filter((item) => ["scheduled", "accepted"].includes(item.status) && item.date >= todayKey)
      .map((item) => ({
        id: `interview-${item.id}`, type: "interview",
        title: item.title || `${item.category || "Mock"} interview`,
        subtitle: `With ${item.peer?.name || "your peer"}`,
        date: item.date, time: item.time || "00:00",
        duration: Number(item.duration) || 45, status: item.status,
      }));
    const upcomingSessions = allSessions
      .filter((session) => !session.completed && session.date >= todayKey)
      .map((session) => ({
        id: `circle-${session.id}`, type: "circle",
        title: session.title || session.topic || "Study circle session",
        subtitle: session.circleName || session.circleTopic || "Study circle",
        date: session.date, time: session.time || "00:00",
        duration: Number(session.duration) || 60, status: "scheduled",
      }));
    const upcoming = [...upcomingInterviews, ...upcomingSessions]
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
      .slice(0, 3);
    const allActivity = (preparationActivity || [])
      .map((item) => {
        const parsed = new Date(item.date || item.created_at || "");
        if (Number.isNaN(parsed.getTime())) return null;
        return {
          id: item.id, date: localDateKey(parsed), title: item.title, detail: item.detail,
          kind: item.type === "interview" ? "interview" : item.type === "study_circle" ? "session" : "preparation",
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.date.localeCompare(a.date));
    const activity = allActivity.slice(0, 4);
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);
    const mondayOffset = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - mondayOffset);
    const week = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      const key = localDateKey(day);
      const count = allActivity.filter((item) => item.date === key).length;
      return { label: day.toLocaleDateString("en", { weekday: "narrow" }), count, date: key };
    });
    const maxCount = Math.max(1, ...week.map((day) => day.count));
    const weeklyTotal = week.reduce((sum, day) => sum + day.count, 0);
    return {
      completedProblems, completedTopics,
      completedInterviews: completedInterviews.length,
      completedSessions: personalStudyActivities.length,
      upcomingInterviewCount: upcomingInterviews.length, upcoming, activity,
      week: week.map((day) => ({ ...day, height: day.count ? Math.max(18, (day.count / maxCount) * 100) : 5 })),
      weeklyTotal,
    };
  }, [preparation, interviews, circles, preparationActivity]);

  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="app-sidebar">
        <div className="sidebar-brand-row">
          <Brand compact />
          <button
            className="icon-button sidebar-collapse-button"
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setSidebarCollapsed((value) => !value)}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>
        </div>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav className="sidebar-nav">
          {nav.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`sidebar-link ${active === label ? "active" : ""}`}
              onClick={() => {
                if (label === "Overview") setQuery("");
                setActive(label);
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-separator" />
        <div className="workspace-label">PERSONAL</div>
        <nav className="sidebar-nav">
          <button
            className={`sidebar-link ${active === "My preparation" ? "active" : ""}`}
            onClick={() => setActive("My preparation")}
          >
            <GraduationCap size={17} />
            <span>My preparation</span>
          </button>
          <button
            className={`sidebar-link ${active === "My profile" ? "active" : ""}`}
            onClick={() => setActive("My profile")}
          >
            <CircleUserRound size={17} />
            <span>My profile</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-label">A SMALL REMINDER</span>
            <p>Progress is built one good session at a time.</p>
            <Leaf size={17} />
          </div>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{active}</strong>
          </div>
          <div className="topbar-right">
            <label className="dashboard-search">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search peers, circles, interviews..."
                aria-label="Search PeerPrep"
              />
            </label>
            {normalizedQuery && (
              <div className="global-search-results">
                {searchResults.length ? searchResults.map((result) => (
                  <button
                    key={result.id}
                    className="global-search-result"
                    onClick={() => {
                      setActive(result.destination);
                      setQuery(result.type === "peer" ? result.title : "");
                    }}
                  >
                    <span className="global-search-result-type">{result.type}</span>
                    <span><strong>{result.title}</strong><small>{result.subtitle}</small></span>
                    <ArrowRight size={14} />
                  </button>
                )) : <div className="global-search-empty">No matching people or workspace items.</div>}
              </div>
            )}
            <ThemeButton theme={theme} onToggle={onToggle} />
            <div className="notification-wrap">
              <button
                className={`icon-button notification-button ${notificationsOpen ? "is-open" : ""}`}
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="notification-count-badge">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <>
                  <button
                    className="notification-backdrop"
                    aria-label="Close notifications"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <section
                    className="notification-panel"
                    aria-label="Notifications"
                  >
                    <div className="notification-panel-head">
                      <div>
                        <span className="panel-kicker">YOUR UPDATES</span>
                        <h2>Notifications</h2>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          className="notification-mark-read"
                          onClick={markNotificationsRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length ? (
                      <div className="notification-list">
                        {notifications.map((item) => (
                          <button
                            className={`notification-item ${item.is_read ? "is-read" : "is-unread"}`}
                            key={item.id}
                            onClick={() => openNotification(item)}
                          >
                            <span
                              className={`notification-icon notification-${item.type}`}
                            >
                              {item.type === "connection" ? (
                                <Users size={16} />
                              ) : item.type === "interview" ? (
                                <CalendarDays size={16} />
                              ) : (
                                <BookOpen size={16} />
                              )}
                            </span>
                            <span className="notification-copy">
                              <strong>{item.title}</strong>
                              <span>{item.message}</span>
                              <small>{new Date(item.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small>
                            </span>
                            {!item.is_read && (
                              <span className="notification-unread-dot" />
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="notification-empty">
                        <BellRing size={22} />
                        <strong>You're all caught up.</strong>
                        <span>
                          New connection requests, interview invitations and
                          circle requests will appear here.
                        </span>
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>

            <div className="account-menu-wrap">
              <button
                className={`user-chip ${accountOpen ? "is-open" : ""}`}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
              >
                <div className="avatar avatar-sage avatar-small">
                  {(profile?.name || currentStudent?.full_name || "Student")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase() || "")
                    .join("")}
                </div>
                <span>
                  {profile?.name || currentStudent?.full_name || "Student"}
                </span>
                <ChevronDown size={14} />
              </button>
              {accountOpen && (
                <>
                  <button
                    className="account-menu-backdrop"
                    aria-label="Close account menu"
                    onClick={() => setAccountOpen(false)}
                  />
                  <div className="account-dropdown" role="menu">
                    <div className="account-dropdown-identity">
                      <strong>
                        {profile?.name ||
                          currentStudent?.full_name ||
                          "Student"}
                      </strong>
                      <span>
                        {currentStudent?.email || "Signed-in account"}
                      </span>
                    </div>
                    <button
                      role="menuitem"
                      onClick={() => {
                        setActive("My profile");
                        setAccountOpen(false);
                      }}
                    >
                      <UserRound size={16} /> My Profile
                    </button>
                    <button
                      role="menuitem"
                      className="account-signout"
                      onClick={() => {
                        setAccountOpen(false);
                        onSignOut?.();
                      }}
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <div className="dashboard-content">
          {active === "My profile" ? (
            <MyProfilePage
              profile={profile}
              onUpdateProfile={onUpdateProfile}
            />
          ) : active === "My preparation" ? (
            <MyPreparationPage
              preparation={preparation}
              onUpdatePreparation={onUpdatePreparation}
              interviews={interviews}
              circles={circles}
              preparationActivity={preparationActivity}
            />
          ) : active === "Find peers" ? (
            <FindPeersPage
              query={query}
              setQuery={setQuery}
              connectionData={connectionData}
              onSendRequest={onSendRequest}
              profile={profile}
              peers={peerDirectory}
            />
          ) : active === "Connections" ? (
            <ConnectionsPage
              connectionData={connectionData}
              onAccept={onAccept}
              onDecline={onDecline}
              onCancel={onCancel}
              onRemove={onRemove}
              onScheduleInterview={(peerId) => {
                setPreselectedInterviewPeerId(peerId);
                setActive("Mock interviews");
              }}
            />
          ) : active === "Study circles" ? (
            <StudyCirclesPage
              circles={circles}
              onCreate={onCreateCircle}
              onJoin={onJoinCircle}
              onRequest={onRequestCircle}
              onCancelRequest={onCancelCircleRequest}
              onLeave={onLeaveCircle}
              onApprove={onApproveCircleRequest}
              onReject={onRejectCircleRequest}
              onAddSession={onAddCircleSession}
              onCompleteSession={onCompleteCircleSession}
              onDeleteCircle={onDeleteCircle}
              onUpdateCircle={onUpdateCircle}
              onDeleteSession={onDeleteCircleSession}
            />
          ) : active === "Mock interviews" ? (
            <MockInterviewsPage
              connectionData={connectionData}
              interviews={interviews}
              onCreate={onCreateInterview}
              onAccept={onAcceptInterview}
              onDecline={onDeclineInterview}
              onCancel={onCancelInterview}
              onComplete={onCompleteInterview}
              onFeedback={onSaveInterviewFeedback}
              preselectedPeerId={preselectedInterviewPeerId}
              onClearPreselectedPeer={() => setPreselectedInterviewPeerId(null)}
            />
          ) : active === "Settings" ? (
            <section className="settings-page">
              <div className="dashboard-heading">
                <div>
                  <div className="section-kicker">
                    PREFERENCES <span>YOUR WORKSPACE</span>
                  </div>
                  <h1>Settings</h1>
                  <p>Make PeerPrep feel comfortable to use, day or night.</p>
                </div>
              </div>
              <div className="settings-layout">
                <section className="settings-card">
                  <div className="settings-card-heading">
                    <span className="settings-icon">
                      <Sun size={18} />
                    </span>
                    <div>
                      <h2>Appearance</h2>
                      <p>Choose the theme you prefer for your workspace.</p>
                    </div>
                  </div>
                  <div className="settings-theme-options">
                    <button
                      className={`settings-theme-option ${theme === "light" ? "selected" : ""}`}
                      onClick={() => theme !== "light" && onToggle()}
                    >
                      <span className="theme-swatch theme-swatch-light" />
                      <strong>Light</strong>
                      <small>Warm ivory and forest green</small>
                      {theme === "light" && <CheckCircle2 size={17} />}
                    </button>
                    <button
                      className={`settings-theme-option ${theme === "dark" ? "selected" : ""}`}
                      onClick={() => theme !== "dark" && onToggle()}
                    >
                      <span className="theme-swatch theme-swatch-dark" />
                      <strong>Dark</strong>
                      <small>Deep green with soft, readable accents</small>
                      {theme === "dark" && <CheckCircle2 size={17} />}
                    </button>
                  </div>
                </section>
                <section className="settings-card">
                  <div className="settings-card-heading">
                    <span className="settings-icon">
                      <ShieldCheck size={18} />
                    </span>
                    <div>
                      <h2>Your data</h2>
                      <p>
                        Your current project demo stores changes in this
                        browser.
                      </p>
                    </div>
                  </div>
                  <div className="settings-info-row">
                    <span>Storage</span>
                    <strong>Browser LocalStorage</strong>
                  </div>
                  <div className="settings-info-row">
                    <span>Sync across devices</span>
                    <strong>Not available in demo</strong>
                  </div>
                  <p className="settings-note">
                    When the FastAPI backend is connected, account data and
                    preferences can be stored securely on the server.
                  </p>
                </section>
              </div>
            </section>
          ) : (
            <>
              <div className="dashboard-heading">
                <div>
                  <div className="section-kicker">
                    {new Date()
                      .toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                      .toUpperCase()}{" "}
                    <span>YOUR SPACE</span>
                  </div>
                  <h1>
                    {active === "Overview"
                      ? "A little progress goes a long way."
                      : active}
                  </h1>
                  <p>
                    {active === "Overview"
                      ? "Here is what is happening in your preparation today."
                      : "Keep your preparation moving, one step at a time."}
                  </p>
                </div>
                <button
                  className="button button-primary"
                  onClick={() => setActive("Find peers")}
                >
                  Find a learning partner <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="dashboard-stat-row">
                <div className="stat-block">
                  <span className="stat-label">PREP ITEMS COMPLETED</span>
                  <strong>{dashboardData.completedProblems}</strong>
                  <small>Across your preparation goals</small>
                </div>
                <div className="stat-block">
                  <span className="stat-label">INTERVIEWS COMPLETED</span>
                  <strong>{dashboardData.completedInterviews}</strong>
                  <small>{dashboardData.upcomingInterviewCount} upcoming</small>
                </div>
                <div className="stat-block">
                  <span className="stat-label">TOPICS COMPLETED</span>
                  <strong>{dashboardData.completedTopics}</strong>
                  <small>Marked comfortable or completed</small>
                </div>
                <div className="stat-block">
                  <span className="stat-label">STUDY SESSIONS</span>
                  <strong>{dashboardData.completedSessions}</strong>
                  <small>Completed in your circles</small>
                </div>
              </div>
              <div className="dashboard-grid">
                <section className="dashboard-panel peer-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-kicker">
                        A GOOD PLACE TO START
                      </span>
                      <h2>People worth meeting.</h2>
                    </div>
                    <button
                      className="subtle-link"
                      onClick={() => setActive("Find peers")}
                    >
                      See all <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <div className="peer-table">
                    {filtered.length ? filtered.map((peer) => (
                      <div className="peer-row" key={peer.id}>
                        <div className={`avatar avatar-${peer.tone}`}>
                          {peer.initials}
                        </div>
                        <div className="peer-info">
                          <strong>{peer.name}</strong>
                          <span>
                            {peer.role || "Student"}{peer.college ? ` · ${peer.college}` : ""}
                          </span>
                        </div>
                        <div className="peer-match">
                          <strong>{peer.match ? `${peer.match}%` : "Peer"}</strong>
                          <small>{peer.match ? "match" : "directory"}</small>
                        </div>
                        <button
                          className="row-arrow"
                          aria-label={`View ${peer.name} in Find peers`}
                          title={`View ${peer.name}`}
                          onClick={() => {
                            setQuery(peer.name);
                            setActive("Find peers");
                          }}
                        >
                          <ArrowUpRight size={17} />
                        </button>
                      </div>
                    )) : (
                      <div className="dashboard-empty-state">
                        <UsersRound size={20} />
                        <p>No other student accounts are available yet.</p>
                        <button className="subtle-link" onClick={() => setActive("Find peers")}>
                          Explore the peer directory <ArrowUpRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="panel-footnote">
                    STUDENTS SHOWN FROM THE LIVE PEER DIRECTORY.
                  </div>
                </section>
                <section className="dashboard-panel upcoming-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-kicker">ON YOUR CALENDAR</span>
                      <h2>Coming up.</h2>
                    </div>
                    <button
                      className="subtle-link"
                      onClick={() => setActive("Mock interviews")}
                    >
                      View calendar <ArrowUpRight size={14} />
                    </button>
                  </div>
                  {dashboardData.upcoming.length ? (
                    dashboardData.upcoming.map((item, index) => {
                      const date = new Date(`${new Date(item.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}T00:00:00`);
                      const time = new Date(`2000-01-01T${item.time}`);
                      return (
                        <div className="upcoming-item" key={item.id}>
                          <div
                            className={`date-tile ${index % 2 ? "date-tile-peach" : ""}`}
                          >
                            <strong>
                              {date.toLocaleDateString("en", {
                                day: "2-digit",
                              })}
                            </strong>
                            <span>
                              {date
                                .toLocaleDateString("en", { month: "short" })
                                .toUpperCase()}
                            </span>
                          </div>
                          <div className="upcoming-info">
                            <strong>{item.title}</strong>
                            <span>{item.subtitle}</span>
                            <small>
                              {time.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}{" "}
                              · {item.duration} minutes ·{" "}
                              {item.type === "interview"
                                ? "Mock interview"
                                : "Study session"}
                            </small>
                          </div>
                          <span
                            className={`status-dot ${item.status === "scheduled" || item.status === "accepted" ? "status-confirmed" : "status-upcoming"}`}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <div className="dashboard-empty-state">
                      <CalendarDays size={20} />
                      <p>No upcoming commitments yet.</p>
                      <button
                        className="subtle-link"
                        onClick={() => setActive("Mock interviews")}
                      >
                        Plan a mock interview <ArrowUpRight size={14} />
                      </button>
                    </div>
                  )}
                  <div className="panel-footnote">YOUR NEXT COMMITMENTS.</div>
                </section>
                <section className="dashboard-panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-kicker">KEEP THE MOMENTUM</span>
                      <h2>Recent activity.</h2>
                    </div>
                    <button
                      className="subtle-link"
                      onClick={() => setActive("My preparation")}
                    >
                      Full history <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <div className="activity-list">
                    {dashboardData.activity.length ? (
                      dashboardData.activity.map((item) => (
                        <div className="activity-item" key={item.id}>
                          <span
                            className={`activity-symbol ${item.kind === "interview" ? "activity-amber" : "activity-green"}`}
                          >
                            {item.kind === "interview" ? (
                              <CalendarDays size={15} />
                            ) : (
                              <Check size={15} />
                            )}
                          </span>
                          <div>
                            <strong>{item.title}</strong>
                            <span>{item.detail}</span>
                          </div>
                          <time>
                            {new Date(
                              `${new Date(item.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}T00:00:00`,
                            ).toLocaleDateString("en", {
                              day: "numeric",
                              month: "short",
                            })}
                          </time>
                        </div>
                      ))
                    ) : (
                      <div className="dashboard-empty-state">
                        <CheckCircle2 size={20} />
                        <p>
                          Your completed interviews and study sessions will
                          appear here.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
                <section className="dashboard-panel progress-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-kicker">
                        YOUR WEEK, AT A GLANCE
                      </span>
                      <h2>Showing up matters.</h2>
                    </div>
                    <span className="week-label">THIS WEEK</span>
                  </div>
                  <div className="weekly-bars">
                    {dashboardData.week.map((day) => (
                      <div
                        className="bar-column"
                        key={day.date}
                        title={`${day.count} completed activities`}
                      >
                        <div className="bar-track">
                          <div
                            className={`bar-fill ${day.date === localDateKey(new Date()) ? "bar-highlight" : ""}`}
                            style={{ height: `${day.height}%` }}
                          />
                        </div>
                        <span>{day.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="progress-caption">
                    <span>Completed activities this week</span>
                    <strong>
                      {dashboardData.weeklyTotal} <small>activities</small>
                    </strong>
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const defaultConnectionData = {
  incoming: [{ id: 4, received: "Today" }],
  outgoing: [{ id: 3, sent: "Yesterday" }],
  connected: [1, 2],
};

const defaultInterviews = [
  {
    id: 101,
    peerId: 1,
    title: "Java technical practice",
    category: "Technical",
    date: "2026-12-29",
    time: "10:30",
    duration: 45,
    status: "scheduled",
    direction: "outgoing",
  },
  {
    id: 102,
    peerId: 2,
    title: "DSA problem-solving session",
    category: "DSA",
    date: "2026-12-30",
    time: "16:00",
    duration: 60,
    status: "pending",
    direction: "incoming",
  },
];

export default Dashboard;
