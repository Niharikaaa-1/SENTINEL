import axios from "axios";

// ==========================================
// SENTINEL BACKEND CONNECTION
// ==========================================

// Local development uses localhost.
// Deployment will use the VITE_API_URL environment variable.
const BACKEND_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const API = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================================
// BACKEND HEALTH CHECK
// ==========================================

export const checkBackendHealth = async () => {
  const response = await API.get("/health");
  return response.data;
};

// ==========================================
// ML THREAT DETECTION
// ==========================================

export const analyzeTraffic = async (trafficData) => {
  const response = await API.post("/analyze", trafficData);
  return response.data;
};

// ==========================================
// AI INCIDENT INVESTIGATION
// ==========================================

export const investigateIncident = async (incidentData) => {
  const response = await API.post("/investigate", {
    incident: incidentData,
  });

  return response.data;
};

// ==========================================
// RESPONSE CENTER DATA
// ==========================================

export const getResponseCenter = async () => {
  const response = await API.get("/response-center");
  return response.data;
};

// ==========================================
// ANALYST APPROVAL / REJECTION
// ==========================================

export const submitResponseDecision = async (runId, decision) => {
  const response = await API.post("/response/decision", {
    run_id: runId,
    decision: decision,
  });

  return response.data;
};

// ==========================================
// OVERVIEW DASHBOARD STATISTICS
// ==========================================

export const getDashboardStats = async () => {
  const response = await API.get("/dashboard/stats");
  return response.data;
};

// ==========================================
// DEFAULT API EXPORT
// ==========================================

export default API;