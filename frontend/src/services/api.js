const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();

const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.startsWith("http://") ||
    configuredApiUrl.startsWith("https://")
    ? configuredApiUrl.replace(/\/$/, "")
    : `https://${configuredApiUrl.replace(/\/$/, "")}`
  : "http://127.0.0.1:8000";

const TOKEN_KEY = "peerprep_access_token";

// ======================================================
// TOKEN MANAGEMENT
// ======================================================

export function getAccessToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function clearAccessToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ======================================================
// BASE API REQUEST
// ======================================================

export async function apiRequest(endpoint, options = {}) {
  const token = getAccessToken();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      `Request failed with status ${response.status}`;

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message),
    );
  }

  return data;
}

// ======================================================
// BACKEND HEALTH
// ======================================================

export function checkBackendHealth() {
  return apiRequest("/api/health");
}

// ======================================================
// AUTHENTICATION
// ======================================================

export function registerStudent(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginStudent(payload) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (data?.access_token) {
    setAccessToken(data.access_token);
  }

  return data;
}

export function getCurrentStudent() {
  return apiRequest("/api/auth/me");
}

export function logoutStudent() {
  clearAccessToken();
}

// Compatibility with AuthPage.jsx
export const loginAccount = loginStudent;
export const registerAccount = registerStudent;

// ======================================================
// PROFILE
// ======================================================

export function getMyProfile() {
  return apiRequest("/api/profile");
}

export function updateMyProfile(payload) {
  return apiRequest("/api/profile", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// Compatibility with App.jsx
export const getProfile = getMyProfile;
export const saveProfile = updateMyProfile;

// ======================================================
// STUDENT DIRECTORY
// ======================================================

export function listStudents() {
  return apiRequest("/api/students");
}

// ======================================================
// CONNECTIONS
// ======================================================

export function listConnections() {
  return apiRequest("/api/connections");
}

export function listIncomingConnectionRequests() {
  return apiRequest("/api/connections/requests/incoming");
}

export function listOutgoingConnectionRequests() {
  return apiRequest("/api/connections/requests/outgoing");
}

export function sendPeerConnectionRequest(studentId) {
  return apiRequest(`/api/connections/requests/${studentId}`, {
    method: "POST",
  });
}

export function acceptPeerConnectionRequest(requestId) {
  return apiRequest(`/api/connections/requests/${requestId}/accept`, {
    method: "POST",
  });
}

export function rejectPeerConnectionRequest(requestId) {
  return apiRequest(`/api/connections/requests/${requestId}/reject`, {
    method: "POST",
  });
}

export function cancelPeerConnectionRequest(requestId) {
  return apiRequest(`/api/connections/requests/${requestId}`, {
    method: "DELETE",
  });
}

export function disconnectPeer(studentId) {
  return apiRequest(`/api/connections/${studentId}`, {
    method: "DELETE",
  });
}

// ======================================================
// MOCK INTERVIEWS
// ======================================================

export function listMockInterviews() {
  return apiRequest("/api/interviews");
}

export function createMockInterview(payload) {
  return apiRequest("/api/interviews", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function acceptMockInterview(interviewId) {
  return apiRequest(`/api/interviews/${interviewId}/accept`, {
    method: "POST",
  });
}

export function declineMockInterview(interviewId) {
  return apiRequest(`/api/interviews/${interviewId}/decline`, {
    method: "POST",
  });
}

export function cancelMockInterview(interviewId) {
  return apiRequest(`/api/interviews/${interviewId}/cancel`, {
    method: "POST",
  });
}

export function completeMockInterview(interviewId) {
  return apiRequest(`/api/interviews/${interviewId}/complete`, {
    method: "POST",
  });
}

export function saveMockInterviewFeedback(interviewId, payload) {
  return apiRequest(`/api/interviews/${interviewId}/feedback`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// ======================================================
// GUIDED DSA PRACTICE PATH
// ======================================================

export function getInterviewPracticePath() {
  return apiRequest("/api/interviews/practice-path");
}

export function answerInterviewPracticePath(payload) {
  return apiRequest("/api/interviews/practice-path/answer", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ======================================================
// STUDY CIRCLES
// ======================================================

export function listStudyCircles() {
  return apiRequest("/api/study-circles");
}

export function createStudyCircle(payload) {
  return apiRequest("/api/study-circles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateStudyCircle(id, payload) {
  return apiRequest(`/api/study-circles/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteStudyCircle(id) {
  return apiRequest(`/api/study-circles/${id}`, {
    method: "DELETE",
  });
}

export function joinStudyCircle(id) {
  return apiRequest(`/api/study-circles/${id}/join`, {
    method: "POST",
  });
}

export function requestStudyCircle(id) {
  return apiRequest(`/api/study-circles/${id}/requests`, {
    method: "POST",
  });
}

export function cancelStudyCircleRequest(id) {
  return apiRequest(`/api/study-circles/${id}/requests/me`, {
    method: "DELETE",
  });
}

export function approveStudyCircleRequest(circleId, requestId) {
  return apiRequest(
    `/api/study-circles/${circleId}/requests/${requestId}/approve`,
    {
      method: "POST",
    },
  );
}

export function rejectStudyCircleRequest(circleId, requestId) {
  return apiRequest(
    `/api/study-circles/${circleId}/requests/${requestId}/reject`,
    {
      method: "POST",
    },
  );
}

export function leaveStudyCircle(id) {
  return apiRequest(`/api/study-circles/${id}/leave`, {
    method: "POST",
  });
}

export function addStudyCircleSession(id, payload) {
  return apiRequest(`/api/study-circles/${id}/sessions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function completeStudyCircleSession(circleId, sessionId) {
  return apiRequest(
    `/api/study-circles/${circleId}/sessions/${sessionId}/complete`,
    {
      method: "POST",
    },
  );
}

export function deleteStudyCircleSession(circleId, sessionId) {
  return apiRequest(`/api/study-circles/${circleId}/sessions/${sessionId}`, {
    method: "DELETE",
  });
}

// ======================================================
// PREPARATION & ACTIVITY
// ======================================================

export function getPreparation() {
  return apiRequest("/api/preparation");
}

export function savePreparation(payload) {
  return apiRequest("/api/preparation", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function listPreparationActivity() {
  return apiRequest("/api/preparation/activity");
}

export function recordPreparationActivity(payload) {
  return apiRequest("/api/preparation/activity", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ======================================================
// PERSISTENT NOTIFICATIONS
// ======================================================

export function listNotifications() {
  return apiRequest("/api/notifications");
}

export function markNotificationRead(notificationId) {
  return apiRequest(`/api/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export function markAllNotificationsRead() {
  return apiRequest("/api/notifications/read-all", { method: "POST" });
}
