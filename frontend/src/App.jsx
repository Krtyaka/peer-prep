import React, { useCallback, useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import LandingPage from "./pages/LandingPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { defaultConnectionData, defaultInterviews } from "./data/demoData.js";
import { Header } from "./components/Shared.jsx";
import { defaultCircles } from "./data/circlesData.js";
import { defaultPreparation } from "./data/preparationData.js";
import { readProfile } from "./data/profileData.js";
import {
  checkBackendHealth,
  getProfile,
  saveProfile,
  getAccessToken,
  setAccessToken,
  getCurrentStudent,
  listStudents,
  listConnections,
  listIncomingConnectionRequests,
  listOutgoingConnectionRequests,
  sendPeerConnectionRequest,
  acceptPeerConnectionRequest,
  rejectPeerConnectionRequest,
  cancelPeerConnectionRequest,
  disconnectPeer,
  listStudyCircles,
  createStudyCircle as createStudyCircleApi,
  updateStudyCircle as updateStudyCircleApi,
  deleteStudyCircle as deleteStudyCircleApi,
  joinStudyCircle as joinStudyCircleApi,
  requestStudyCircle as requestStudyCircleApi,
  cancelStudyCircleRequest as cancelStudyCircleRequestApi,
  approveStudyCircleRequest as approveStudyCircleRequestApi,
  rejectStudyCircleRequest as rejectStudyCircleRequestApi,
  leaveStudyCircle as leaveStudyCircleApi,
  addStudyCircleSession as addStudyCircleSessionApi,
  completeStudyCircleSession as completeStudyCircleSessionApi,
  deleteStudyCircleSession as deleteStudyCircleSessionApi,
  getPreparation,
  savePreparation,
  listPreparationActivity,
  recordPreparationActivity,
  listMockInterviews,
  createMockInterview,
  acceptMockInterview,
  declineMockInterview,
  cancelMockInterview,
  completeMockInterview,
  saveMockInterviewFeedback,
} from "./services/api.js";
import AuthPage from "./components/AuthPage.jsx";

function readStored(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function toPeer(student) {
  const name = student.profile_name || student.full_name || "Student";
  const parts = name.trim().split(/\s+/);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
  const strengths = Array.isArray(student.strengths) ? student.strengths : [];
  const learningItems = Array.isArray(student.learning) ? student.learning : [];
  return {
    id: student.id,
    name,
    initials: initials || "ST",
    tone: "sage",
    role: student.headline || student.course || "Student",
    year: student.year || "",
    college:
      student.college || student.university || "University not specified",
    availability: student.availability || "Not specified",
    skills: strengths,
    strength: strengths.join(", "),
    learning: learningItems.join(", "),
    interests: Array.isArray(student.interests) ? student.interests : [],
    bio: student.about || "",
    location: student.location || "",
    partnerPreference: student.partnerPreference || "",
  };
}

function toCircle(circle) {
  return {
    ...circle,
    members: (circle.members || []).map((member) =>
      typeof member === "string"
        ? member
        : member.name === "you"
          ? "you"
          : member.name,
    ),
    requests: (circle.requests || []).map((request) =>
      typeof request === "string" ? request : request.name,
    ),
    requestRecords: circle.requestRecords || [],
    creator: circle.creator === "you" ? "you" : circle.creator,
  };
}

function buildConnectionData(incomingRows, outgoingRows, connectedRows) {
  return {
    incoming: incomingRows.map((row) => ({
      ...toPeer(row.sender || {}),
      id: row.sender_id,
      requestId: row.id,
      received: "Recently",
    })),
    outgoing: outgoingRows.map((row) => ({
      ...toPeer(row.receiver || {}),
      id: row.receiver_id,
      requestId: row.id,
      sent: "Recently",
    })),
    connected: connectedRows.map(toPeer),
  };
}

function toInterviewView(item) {
  const scheduled = new Date(item.scheduled_at);
  const pad = (value) => String(value).padStart(2, "0");
  const statusMap = {
    PENDING: "pending",
    SCHEDULED: "scheduled",
    COMPLETED: "completed",
    DECLINED: "declined",
    CANCELLED: "cancelled",
  };

  return {
    id: item.id,
    peerId: item.peer_id,
    peer: {
      id: item.peer?.id ?? item.peer_id,
      name: item.peer?.full_name || "Student",
      initials: (item.peer?.full_name || "Student")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "")
        .join(""),
      tone: "sage",
    },
    title: item.title,
    category: item.category,
    date: `${scheduled.getFullYear()}-${pad(scheduled.getMonth() + 1)}-${pad(scheduled.getDate())}`,
    time: `${pad(scheduled.getHours())}:${pad(scheduled.getMinutes())}`,
    duration: item.duration_minutes,
    status: statusMap[item.status] || String(item.status).toLowerCase(),
    direction: item.direction,
    feedback: item.feedback || null,
  };
}

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("peerprep-theme") || "light",
  );
  const [view, setView] = useState("landing");
  const [connectionData, setConnectionData] = useState(() =>
    readStored("peerprep-connections", defaultConnectionData),
  );
  const [interviews, setInterviews] = useState(() =>
    readStored("peerprep-interviews", defaultInterviews),
  );
  const [circles, setCircles] = useState(() =>
    readStored("peerprep-circles", defaultCircles),
  );
  const [preparation, setPreparation] = useState(() =>
    readStored("peerprep-preparation", defaultPreparation),
  );
  const [preparationActivity, setPreparationActivity] = useState([]);
  const [profile, setProfile] = useState(readProfile);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [peerDirectory, setPeerDirectory] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(false);

  // Load the profile from SQLite. LocalStorage remains a fallback cache so
  // the existing demo remains usable if the backend is temporarily offline.
  useEffect(() => {
    checkBackendHealth()
      .then((health) => console.info("PeerPrep backend connected:", health))
      .catch((error) =>
        console.warn("PeerPrep backend is not reachable yet:", error.message),
      );

    const token = getAccessToken();
    if (!token) {
      setProfileLoaded(true);
      return;
    }
    getCurrentStudent()
      .then(async (student) => {
        setCurrentStudent(student);
        const savedProfile = await getProfile();
        const [
          students,
          connected,
          incoming,
          outgoing,
          circlesFromApi,
          preparationFromApi,
          activityFromApi,
          interviewsFromApi,
        ] = await Promise.all([
          listStudents(),
          listConnections(),
          listIncomingConnectionRequests(),
          listOutgoingConnectionRequests(),
          listStudyCircles(),
          getPreparation(),
          listPreparationActivity(),
          listMockInterviews(),
        ]);
        setPeerDirectory(
          students.filter((item) => item.id !== student.id).map(toPeer),
        );
        setConnectionData(buildConnectionData(incoming, outgoing, connected));
        setCircles(circlesFromApi.map(toCircle));
        setInterviews(interviewsFromApi.map(toInterviewView));
        // Each authenticated student starts with their own saved preparation.
        // A new account receives an empty workspace; demo localStorage data is
        // never migrated into a newly registered student's database record.
        const initialPreparation = {
          goals: preparationFromApi.goals || [],
          topics: preparationFromApi.topics || [],
          skills: preparationFromApi.skills || [],
        };
        setPreparation(initialPreparation);
        setPreparationActivity(activityFromApi);
        return savedProfile;
      })
      .then((savedProfile) => {
        setProfile(savedProfile);
        localStorage.setItem("peerprep-profile", JSON.stringify(savedProfile));
        setView("dashboard");
      })
      .catch((error) => {
        console.warn("Saved session is no longer valid:", error.message);
        setAccessToken(null);
      })
      .finally(() => setProfileLoaded(true));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("peerprep-theme", theme);
  }, [theme]);
  useEffect(
    () =>
      localStorage.setItem(
        "peerprep-connections",
        JSON.stringify(connectionData),
      ),
    [connectionData],
  );
  useEffect(
    () =>
      localStorage.setItem("peerprep-interviews", JSON.stringify(interviews)),
    [interviews],
  );
  useEffect(
    () => localStorage.setItem("peerprep-circles", JSON.stringify(circles)),
    [circles],
  );
  useEffect(
    () =>
      localStorage.setItem("peerprep-preparation", JSON.stringify(preparation)),
    [preparation],
  );
  useEffect(() => {
    localStorage.setItem("peerprep-profile", JSON.stringify(profile));
  }, [profile]);

  const updateProfile = async (nextProfile) => {
    if (!profileLoaded)
      throw new Error("Profile is still loading. Please try again.");
    const savedProfile = await saveProfile(nextProfile);
    setProfile(savedProfile);
    return savedProfile;
  };

  const toggleTheme = () =>
    setTheme((current) => (current === "light" ? "dark" : "light"));

  const handleAuthenticated = async () => {
    try {
      const student = await getCurrentStudent();
      setCurrentStudent(student);
      const savedProfile = await getProfile();
      const [
        students,
        connected,
        incoming,
        outgoing,
        circlesFromApi,
        preparationFromApi,
        activityFromApi,
        interviewsFromApi,
      ] = await Promise.all([
        listStudents(),
        listConnections(),
        listIncomingConnectionRequests(),
        listOutgoingConnectionRequests(),
        listStudyCircles(),
        getPreparation(),
        listPreparationActivity(),
        listMockInterviews(),
      ]);
      setPeerDirectory(
        students.filter((item) => item.id !== student.id).map(toPeer),
      );
      setConnectionData(buildConnectionData(incoming, outgoing, connected));
      setCircles(circlesFromApi.map(toCircle));
      setInterviews(interviewsFromApi.map(toInterviewView));
      // Do not copy browser demo data into a newly registered account.
      // The API returns empty arrays until this student saves their own data.
      const initialPreparation = {
        goals: preparationFromApi.goals || [],
        topics: preparationFromApi.topics || [],
        skills: preparationFromApi.skills || [],
      };
      setPreparation(initialPreparation);
      setPreparationActivity(activityFromApi);
      setProfile(savedProfile);
      localStorage.setItem("peerprep-profile", JSON.stringify(savedProfile));
      setView("dashboard");
    } catch (error) {
      setAccessToken(null);
      throw error;
    }
  };
  const handleSignOut = () => {
    setAccessToken(null);
    setCurrentStudent(null);
    setProfileLoaded(true);
    setView("landing");
  };

  const refreshPeerDirectory = useCallback(async () => {
    const students = await listStudents();
    setPeerDirectory(
      students.filter((item) => item.id !== currentStudent?.id).map(toPeer),
    );
  }, [currentStudent?.id]);

  const refreshConnections = useCallback(async () => {
    const [connected, incoming, outgoing] = await Promise.all([
      listConnections(),
      listIncomingConnectionRequests(),
      listOutgoingConnectionRequests(),
    ]);

    setConnectionData(buildConnectionData(incoming, outgoing, connected));
  }, []);

  const refreshCircles = useCallback(async () => {
    const rows = await listStudyCircles();
    setCircles(rows.map(toCircle));
  }, []);

  const refreshPreparation = useCallback(async () => {
    const [saved, activity] = await Promise.all([
      getPreparation(),
      listPreparationActivity(),
    ]);
    // Always replace local state, including with empty arrays. This prevents
    // one student's data remaining visible after switching to a new account.
    setPreparation({
      goals: saved.goals || [],
      topics: saved.topics || [],
      skills: saved.skills || [],
    });
    setPreparationActivity(activity);
  }, []);

  const refreshInterviews = useCallback(async () => {
    const rows = await listMockInterviews();
    setInterviews(rows.map(toInterviewView));
  }, []);

  const updatePreparation = async (nextPreparation) => {
    const saved = await savePreparation({
      goals: nextPreparation.goals || [],
      topics: nextPreparation.topics || [],
      skills: nextPreparation.skills || [],
    });
    setPreparation({
      goals: saved.goals || [],
      topics: saved.topics || [],
      skills: saved.skills || [],
    });
    await recordPreparationActivity({
      title: "Updated preparation progress",
      detail: "Goals, topics or skill proficiency changed",
      activity_type: "preparation",
    });
    setPreparationActivity(await listPreparationActivity());
  };

  // Automatically sync connection and study-circle changes across logged-in users.
  useEffect(() => {
    if (!currentStudent || view !== "dashboard") return;

    const intervalId = setInterval(() => {
      refreshPeerDirectory().catch((error) => {
        console.warn("Unable to refresh peer profiles:", error.message);
      });
      refreshConnections().catch((error) => {
        console.warn("Unable to refresh connection data:", error.message);
      });
      refreshCircles().catch((error) => {
        console.warn("Unable to refresh study circles:", error.message);
      });
      refreshPreparation().catch((error) => {
        console.warn("Unable to refresh preparation:", error.message);
      });
      refreshInterviews().catch((error) => {
        console.warn("Unable to refresh mock interviews:", error.message);
      });
    }, 5000);

    return () => clearInterval(intervalId);
  }, [
    currentStudent,
    view,
    refreshPeerDirectory,
    refreshConnections,
    refreshCircles,
    refreshPreparation,
    refreshInterviews,
  ]);

  const sendConnectionRequest = async (id) => {
    await sendPeerConnectionRequest(id);
    await refreshConnections();
  };
  const acceptConnection = async (requestId) => {
    await acceptPeerConnectionRequest(requestId);
    await refreshConnections();
  };
  const declineConnection = async (requestId) => {
    await rejectPeerConnectionRequest(requestId);
    await refreshConnections();
  };
  const cancelConnectionRequest = async (requestId) => {
    await cancelPeerConnectionRequest(requestId);
    await refreshConnections();
  };
  const removeConnection = async (id) => {
    await disconnectPeer(id);
    await refreshConnections();
  };
  const createInterview = async (details) => {
    const scheduledAt = new Date(`${details.date}T${details.time}:00`);
    if (Number.isNaN(scheduledAt.getTime())) {
      throw new Error("Please choose a valid interview date and time.");
    }
    await createMockInterview({
      partner_id: Number(details.peerId),
      title: details.title,
      category: details.category,
      scheduled_at: scheduledAt.toISOString(),
      duration_minutes: Number(details.duration),
    });
    await refreshInterviews();
  };

  const acceptInterview = async (id) => {
    await acceptMockInterview(id);
    await refreshInterviews();
  };

  const declineInterview = async (id) => {
    await declineMockInterview(id);
    await refreshInterviews();
  };

  const cancelInterview = async (id) => {
    await cancelMockInterview(id);
    await refreshInterviews();
  };

  const completeInterview = async (id) => {
    await completeMockInterview(id);
    await refreshInterviews();
    await recordPreparationActivity({
      title: "Completed a mock interview",
      detail: "Platform activity · Mock interview",
      activity_type: "interview",
    });
    await refreshPreparation();
  };

  const saveInterviewFeedback = async (id, feedback) => {
    await saveMockInterviewFeedback(id, {
      rating: Number(feedback.rating),
      comment: feedback.comment || "",
    });
    await refreshInterviews();
  };

  const runCircleAction = async (action) => {
    try {
      await action();
    } catch (error) {
      toast.error(error.message || "Unable to update this study circle.");
    }
  };
  const createCircle = (details) =>
    runCircleAction(async () => {
      await createStudyCircleApi({
        ...details,
        capacity: Number(details.capacity),
        privacy: details.privacy,
      });
      await refreshCircles();
    });
  const joinCircle = (id) =>
    runCircleAction(async () => {
      await joinStudyCircleApi(id);
      await refreshCircles();
    });
  const requestCircle = (id) =>
    runCircleAction(async () => {
      await requestStudyCircleApi(id);
      await refreshCircles();
    });
  const cancelCircleRequest = (id) =>
    runCircleAction(async () => {
      await cancelStudyCircleRequestApi(id);
      await refreshCircles();
    });
  const leaveCircle = (id) =>
    runCircleAction(async () => {
      await leaveStudyCircleApi(id);
      await refreshCircles();
    });
  const deleteCircle = (id) =>
    runCircleAction(async () => {
      await deleteStudyCircleApi(id);
      await refreshCircles();
    });
  const updateCircle = (id, changes) =>
    runCircleAction(async () => {
      await updateStudyCircleApi(id, {
        ...changes,
        capacity: Number(changes.capacity),
        privacy: changes.privacy,
      });
      await refreshCircles();
    });
  const deleteCircleSession = (circleId, sessionId) =>
    runCircleAction(async () => {
      await deleteStudyCircleSessionApi(circleId, sessionId);
      await refreshCircles();
    });
  const approveCircleRequest = (id, requestId) =>
    runCircleAction(async () => {
      await approveStudyCircleRequestApi(id, requestId);
      await refreshCircles();
    });
  const rejectCircleRequest = (id, requestId) =>
    runCircleAction(async () => {
      await rejectStudyCircleRequestApi(id, requestId);
      await refreshCircles();
    });
  const addCircleSession = (id, details) =>
    runCircleAction(async () => {
      await addStudyCircleSessionApi(id, {
        ...details,
        duration: Number(details.duration) || 60,
      });
      await refreshCircles();
    });
  const completeCircleSession = (circleId, sessionId) =>
    runCircleAction(async () => {
      await completeStudyCircleSessionApi(circleId, sessionId);
      await refreshCircles();
      await recordPreparationActivity({
        title: "Completed a study circle session",
        detail: "Platform activity · Study circle",
        activity_type: "study_circle",
      });
      await refreshPreparation();
    });

  return (
    <div className={`app-root theme-${theme}`}>
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={10}
        toastOptions={{
          duration: 3000,
          style: {
            background: "var(--surface)",
            color: "var(--ink)",
            border: "1px solid var(--line)",
            borderRadius: "3px",
            padding: "12px 16px",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "14px",
            boxShadow: "var(--shadow)",
          },
          success: { iconTheme: { primary: "#174C3D", secondary: "#F5F3EB" } },
          error: { iconTheme: { primary: "#B65F4A", secondary: "#F5F3EB" } },
        }}
      />
      {view === "landing" ? (
        <>
          <Header
            theme={theme}
            onToggle={toggleTheme}
            onEnter={() => setView("auth")}
          />
          <LandingPage onEnter={() => setView("auth")} />
        </>
      ) : view === "auth" ? (
        <AuthPage
          onBack={() => setView("landing")}
          onAuthenticated={handleAuthenticated}
        />
      ) : (
        <Dashboard
          currentStudent={currentStudent}
          onSignOut={handleSignOut}
          theme={theme}
          onToggle={toggleTheme}
          connectionData={connectionData}
          onSendRequest={sendConnectionRequest}
          onAccept={acceptConnection}
          onDecline={declineConnection}
          onCancel={cancelConnectionRequest}
          onRemove={removeConnection}
          interviews={interviews}
          onCreateInterview={createInterview}
          onAcceptInterview={acceptInterview}
          onDeclineInterview={declineInterview}
          onCancelInterview={cancelInterview}
          onCompleteInterview={completeInterview}
          onSaveInterviewFeedback={saveInterviewFeedback}
          circles={circles}
          onCreateCircle={createCircle}
          onJoinCircle={joinCircle}
          onRequestCircle={requestCircle}
          onCancelCircleRequest={cancelCircleRequest}
          onLeaveCircle={leaveCircle}
          onApproveCircleRequest={approveCircleRequest}
          onRejectCircleRequest={rejectCircleRequest}
          onAddCircleSession={addCircleSession}
          onCompleteCircleSession={completeCircleSession}
          onDeleteCircle={deleteCircle}
          onUpdateCircle={updateCircle}
          onDeleteCircleSession={deleteCircleSession}
          preparation={preparation}
          onUpdatePreparation={updatePreparation}
          preparationActivity={preparationActivity}
          profile={profile}
          onUpdateProfile={updateProfile}
          peerDirectory={peerDirectory}
        />
      )}
    </div>
  );
}
