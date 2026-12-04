
import { useState, useEffect, useCallback, useRef } from "react";

import {
  LayoutDashboard,
  ShieldAlert,
  Search,
  ShieldCheck,
  ScrollText,
  Bell,
  ChevronDown,
  Activity,
  Network,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  Clock3,
  CircleDot,
  RefreshCw,
  X,
  Check,
  UserRound,
  Settings,
  Wifi,
  LogOut,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  analyzeTraffic,
  getDashboardStats,
  getResponseCenter,
} from "./services/api";

import ThreatDetection from "./components/ThreatDetection";
import Investigation from "./components/Investigation";
import ResponseCenter from "./components/ResponseCenter";
import AuditLogs from "./components/AuditLogs";

import "./App.css";


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Threat Detection", icon: ShieldAlert },
  { label: "Investigation", icon: Search },
  { label: "Response Center", icon: ShieldCheck },
  { label: "Audit Logs", icon: ScrollText },
];


// ==========================================
// DEFAULT DASHBOARD STATISTICS
// ==========================================

const initialStats = {
  total_requests: 0,
  anomalous_requests: 0,
  normal_requests: 0,
  anomaly_rate: 0,
  normal_rate: 0,
  model_name: null,
  model_version: null,
  decision_threshold: null,
  last_analyzed_at: null,
  status: "loading",
};


// ==========================================
// DATE FORMATTERS
// ==========================================

function formatLastAnalyzed(value) {
  if (!value) return "No analysis recorded yet";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Timestamp unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}


function formatNotificationDate(value) {
  if (!value) return "Time unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}


function formatAction(value) {
  const actions = {
    simulate_ip_quarantine: "Simulated IP Quarantine",
    simulate_port_block: "Simulated Port Blocking",
    investigate: "Further Investigation",
    escalate_for_review: "Escalation for Review",
  };

  return actions[value] || value || "Action unavailable";
}


// ==========================================
// NOTIFICATION STYLES
// ==========================================

const notificationStyles = {
  wrapper: {
    position: "relative",
  },

  button: {
    position: "relative",
    width: "38px",
    height: "38px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    borderRadius: "6px",
    background: "transparent",
    color: "#625e54",
    cursor: "pointer",
    transition: "background 0.2s ease",
  },

  badge: {
    position: "absolute",
    top: "0px",
    right: "-2px",
    minWidth: "17px",
    height: "17px",
    padding: "0 4px",
    borderRadius: "20px",
    background: "#a66e55",
    color: "#fff",
    fontSize: "9px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #efeee9",
  },

  dropdown: {
    position: "absolute",
    top: "49px",
    right: "-12px",
    width: "360px",
    maxWidth: "calc(100vw - 30px)",
    maxHeight: "460px",
    overflowY: "auto",
    background: "#faf9f6",
    border: "1px solid #e5e2d9",
    borderRadius: "9px",
    boxShadow: "0 12px 35px rgba(36, 35, 31, 0.16)",
    zIndex: 1000,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "17px 18px",
    borderBottom: "1px solid #eae7df",
  },

  heading: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 700,
    color: "#302d27",
  },

  subheading: {
    margin: "5px 0 0",
    fontSize: "10px",
    color: "#918b7e",
  },

  closeButton: {
    border: "none",
    background: "transparent",
    color: "#898377",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "5px",
  },

  notification: {
    display: "flex",
    gap: "12px",
    width: "100%",
    padding: "16px 17px",
    border: "none",
    borderBottom: "1px solid #eee9e0",
    background: "transparent",
    textAlign: "left",
    cursor: "pointer",
    transition: "background 0.2s ease",
  },

  notificationIcon: {
    width: "35px",
    height: "35px",
    minWidth: "35px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "7px",
    background: "#f5ece6",
    color: "#a66e55",
  },

  notificationContent: {
    flex: 1,
    minWidth: 0,
  },

  notificationTitle: {
    margin: "0 0 6px",
    fontSize: "12px",
    fontWeight: 700,
    color: "#37342e",
  },

  notificationDescription: {
    margin: 0,
    fontSize: "11px",
    color: "#777166",
    lineHeight: 1.6,
    overflowWrap: "anywhere",
  },

  notificationMeta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    marginTop: "9px",
    fontSize: "9px",
    color: "#999387",
  },

  severity: {
    color: "#a66e55",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  empty: {
    padding: "35px 20px",
    textAlign: "center",
  },

  emptyIcon: {
    width: "43px",
    height: "43px",
    margin: "0 auto 12px",
    borderRadius: "50%",
    background: "#efede6",
    color: "#8c846f",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    margin: "0 0 6px",
    fontSize: "12px",
    fontWeight: 700,
    color: "#37342e",
  },

  emptyDescription: {
    margin: 0,
    fontSize: "10px",
    lineHeight: 1.6,
    color: "#999387",
  },

  footer: {
    padding: "12px 17px",
    background: "#f4f2ec",
    color: "#918b7e",
    fontSize: "9px",
    textAlign: "center",
  },
};


// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {

  const [activePage, setActivePage] = useState("Overview");

  // ML analysis states
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // Dashboard statistics
  const [dashboardStats, setDashboardStats] = useState(initialStats);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Selected incident for investigation
  const [selectedIncident, setSelectedIncident] = useState(null);

  // Notification states
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const notificationRef = useRef(null);

  // Analyst profile states
  const [profileOpen, setProfileOpen] = useState(false);
  const [showApprovalBadge, setShowApprovalBadge] = useState(true);

  const profileRef = useRef(null);


  // ==========================================
  // FETCH LIVE DASHBOARD STATISTICS
  // ==========================================

  const fetchDashboardStats = useCallback(async () => {

    try {

      const data = await getDashboardStats();

      setDashboardStats(data);
      setStatsError("");

    } catch (error) {

      console.error("Dashboard Statistics Error:", error);

      setStatsError(
        error.response?.data?.detail ||
        error.message ||
        "Unable to retrieve dashboard statistics."
      );

    } finally {

      setStatsLoading(false);

    }

  }, []);


  // ==========================================
  // FETCH PENDING APPROVAL NOTIFICATIONS
  // ==========================================

  const fetchNotifications = useCallback(async () => {

    try {

      const data = await getResponseCenter();

      const pending = Array.isArray(data?.pending)
        ? data.pending
        : [];

      setPendingApprovals(pending);
      setNotificationError("");

    } catch (error) {

      console.error("Notification Fetch Error:", error);

      setNotificationError(
        error.response?.data?.detail ||
        error.message ||
        "Unable to retrieve notifications."
      );

    }

  }, []);


  // ==========================================
  // INITIAL LOAD + AUTOMATIC REFRESH
  // ==========================================

  useEffect(() => {

    fetchDashboardStats();
    fetchNotifications();

    const interval = setInterval(() => {
      fetchDashboardStats();
      fetchNotifications();
    }, 5000);

    return () => clearInterval(interval);

  }, [fetchDashboardStats, fetchNotifications]);


  // ==========================================
  // CLOSE NOTIFICATION DROPDOWN ON OUTSIDE CLICK
  // ==========================================

  useEffect(() => {

    if (!notificationOpen) return;

    const handleOutsideClick = (event) => {

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }

    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };

  }, [notificationOpen]);


  // ==========================================
  // CLOSE PROFILE MENU ON OUTSIDE CLICK
  // ==========================================

  useEffect(() => {

    if (!profileOpen) return;

    const handleOutsideClick = (event) => {

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }

    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };

  }, [profileOpen]);


  // ==========================================
  // OPEN RESPONSE CENTER FROM NOTIFICATION
  // ==========================================

  const handleNotificationClick = () => {

    setNotificationOpen(false);
    setActivePage("Response Center");

  };


  // ==========================================
  // LIVE DASHBOARD METRICS
  // ==========================================

  const metrics = [
    {
      label: "Total Requests",
      value: dashboardStats.total_requests.toLocaleString("en-IN"),
      description: "Requests evaluated",
      icon: Network,
    },
    {
      label: "Detected Anomalies",
      value: dashboardStats.anomalous_requests.toLocaleString("en-IN"),
      description: "Predicted anomalous",
      icon: AlertTriangle,
    },
    {
      label: "Normal Traffic",
      value: dashboardStats.normal_requests.toLocaleString("en-IN"),
      description: "Predicted normal",
      icon: CheckCircle2,
    },
    {
      label: "Anomaly Rate",
      value: `${dashboardStats.anomaly_rate}%`,
      description: "Share of analyzed requests",
      icon: Activity,
    },
  ];


  // ==========================================
  // LIVE TRAFFIC CHART DATA
  // ==========================================

  const trafficData = [
    {
      name: "Normal",
      value: dashboardStats.normal_requests,
      color: "#9b9a80",
    },
    {
      name: "Anomalous",
      value: dashboardStats.anomalous_requests,
      color: "#a66e55",
    },
  ];


  // ==========================================
  // OVERVIEW SAMPLE TRAFFIC ANALYSIS
  // ==========================================

  const handleAnalyzeTraffic = async () => {

    setLoading(true);
    setApiError("");
    setAnalysisResult(null);

    const sampleTraffic = {
      request_fields: {
        Method: "GET",
        "User-Agent": "Mozilla/5.0",
        Pragma: "no-cache",
        "Cache-Control": "no-cache",
        Accept: "text/html,application/xhtml+xml",
        "Accept-encoding": "gzip, deflate",
        "Accept-charset": "UTF-8",
        language: "en-US",
        host: "example.com",
        cookie: "",
        "content-type": "text/html",
        connection: "keep-alive",
        lenght: "",
        content: "",
        URL: "/products?id=123",
      },
      source_ip: "192.168.1.10",
      destination_port: 80,
    };

    try {

      const result = await analyzeTraffic(sampleTraffic);

      setAnalysisResult(result);

      await fetchDashboardStats();
      await fetchNotifications();

    } catch (error) {

      console.error("SENTINEL API Error:", error);

      setApiError(
        error.response?.data?.detail ||
        error.message ||
        "Unable to connect to SENTINEL backend."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // SEND ML RESULT TO INVESTIGATION
  // ==========================================

  const handleInvestigationRequest = (incident) => {

    setSelectedIncident(incident);
    setActivePage("Investigation");

  };


  // ==========================================
  // APPLICATION UI
  // ==========================================

  return (

    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-mark">S</div>

          <div>
            <h2>SENTINEL</h2>
            <span>THREAT INTELLIGENCE</span>
          </div>

        </div>


        <div className="sidebar-section-label">
          WORKSPACE
        </div>


        <nav className="navigation">

          {navigation.map(({ label, icon: Icon }) => (

            <button
              key={label}
              className={`nav-item ${
                activePage === label ? "active" : ""
              }`}
              onClick={() => setActivePage(label)}
            >

              <Icon size={18} strokeWidth={1.8} />

              <span>{label}</span>

            </button>

          ))}

        </nav>


        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div className="engine-status">

            <div className="status-heading">
              <span className="status-dot" />
              SYSTEM STATUS
            </div>

            <h3>Detection Engine</h3>

            <p>
              {dashboardStats.model_name || "Logistic Regression"}
              {" · "}
              {dashboardStats.model_version || "v1.0"}
            </p>

            <span className="online-label">
              ONLINE
            </span>

          </div>


          {/* ==================================
              SENTINEL ANALYST PROFILE
          ================================== */}

          <div className="profile-wrapper" ref={profileRef}>

            <button
              type="button"
              className={`profile ${profileOpen ? "profile-active" : ""}`}
              onClick={() => setProfileOpen((previous) => !previous)}
              aria-expanded={profileOpen}
              aria-haspopup="true"
              aria-label="Open analyst account menu"
            >

              <div className="profile-avatar">
                S
              </div>

              <div className="profile-identity">
                <strong>SENTINEL Analyst</strong>
                <span>Security Operations</span>
              </div>

              <ChevronDown
                size={16}
                className={`profile-chevron ${
                  profileOpen ? "profile-chevron-open" : ""
                }`}
              />

            </button>


            {/* PROFILE DROPDOWN */}

            {profileOpen && (

              <div className="profile-dropdown">

                {/* PROFILE HEADER */}

                <div className="profile-dropdown-header">

                  <div className="profile-dropdown-avatar">
                    S
                  </div>

                  <div>
                    <strong>SENTINEL Analyst</strong>
                    <span>Security Operations Account</span>
                  </div>

                </div>


                {/* ACCOUNT INFORMATION */}

                <div className="profile-account-details">

                  <div className="profile-detail-row">
                    <span>Account Type</span>
                    <strong>System Analyst</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Access Level</span>
                    <strong>Administrator</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Workspace</span>
                    <strong>SENTINEL Console</strong>
                  </div>

                </div>


                {/* CONSOLE STATUS */}

                <div className="profile-console-status">

                  <div className="profile-menu-icon">
                    <Wifi size={16} />
                  </div>

                  <div>
                    <strong>Backend Connection</strong>

                    <span>
                      {dashboardStats.status === "live"
                        ? "Connected"
                        : dashboardStats.status === "loading"
                          ? "Checking connection..."
                          : "Status unavailable"}
                    </span>
                  </div>

                  <span
                    className={`profile-connection-dot ${
                      dashboardStats.status === "live" ? "connected" : ""
                    }`}
                  />

                </div>


                {/* ACCOUNT SETTINGS */}

                <div className="profile-settings">

                  <div className="profile-settings-heading">
                    <Settings size={15} />
                    <strong>Account Settings</strong>
                  </div>

                  <button
                    type="button"
                    className="profile-setting-option"
                    onClick={() =>
                      setShowApprovalBadge((previous) => !previous)
                    }
                  >

                    <div>
                      <strong>Approval Count Badge</strong>
                      <span>
                        Show pending approvals on the bell
                      </span>
                    </div>

                    <span
                      className={`profile-toggle ${
                        showApprovalBadge ? "toggle-enabled" : ""
                      }`}
                      aria-label={
                        showApprovalBadge ? "Enabled" : "Disabled"
                      }
                    >
                      <span />
                    </span>

                  </button>

                </div>


                {/* SIGN OUT */}

                <div className="profile-dropdown-footer">

                  <button
                    type="button"
                    className="profile-signout"
                    disabled
                    title="Authentication is not configured"
                  >
                    <LogOut size={15} />
                    Sign Out
                    <span>Unavailable</span>
                  </button>

                  <p>
                    Authentication is not configured for this workspace.
                  </p>

                </div>

              </div>

            )}

          </div>

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <main className="main-content">


        {/* TOPBAR */}

        <header className="topbar">

          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>


          <div className="topbar-right">

            <span className="live-indicator">
              <span className="status-dot" />
              SYSTEM ONLINE
            </span>


            {/* ==================================
                NOTIFICATION BELL
            ================================== */}

            <div
              ref={notificationRef}
              style={notificationStyles.wrapper}
            >

              <button
                type="button"
                aria-label={`Notifications, ${pendingApprovals.length} pending approvals`}
                aria-expanded={notificationOpen}
                aria-haspopup="true"
                className="icon-button"
                style={{
                  ...notificationStyles.button,
                  background: notificationOpen ? "#e8e5dc" : "transparent",
                }}
                onClick={() => setNotificationOpen((previous) => !previous)}
                onMouseEnter={(event) => {
                  event.currentTarget.style.background = "#e8e5dc";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.background = notificationOpen
                    ? "#e8e5dc"
                    : "transparent";
                }}
              >

                <Bell size={19} />

                {showApprovalBadge && pendingApprovals.length > 0 && (

                  <span style={notificationStyles.badge}>
                    {pendingApprovals.length > 99
                      ? "99+"
                      : pendingApprovals.length}
                  </span>

                )}

              </button>


              {/* NOTIFICATION DROPDOWN */}

              {notificationOpen && (

                <div
                  style={notificationStyles.dropdown}
                  role="dialog"
                  aria-label="Notifications"
                >

                  <div style={notificationStyles.header}>

                    <div>

                      <h3 style={notificationStyles.heading}>
                        Notifications
                      </h3>

                      <p style={notificationStyles.subheading}>
                        {pendingApprovals.length > 0
                          ? `${pendingApprovals.length} approval request${pendingApprovals.length === 1 ? "" : "s"} require your attention`
                          : "Your security activity updates"}
                      </p>

                    </div>


                    <button
                      type="button"
                      aria-label="Close notifications"
                      style={notificationStyles.closeButton}
                      onClick={() => setNotificationOpen(false)}
                    >
                      <X size={17} />
                    </button>

                  </div>


                  {/* NOTIFICATION ERROR */}

                  {notificationError && (

                    <div
                      role="alert"
                      style={{
                        padding: "15px",
                        color: "#a33a32",
                        fontSize: "11px",
                        lineHeight: 1.6,
                      }}
                    >
                      {notificationError}
                    </div>

                  )}


                  {/* PENDING APPROVALS */}

                  {pendingApprovals.length > 0 ? (

                    pendingApprovals.map((item) => {

                      const incident = item.incident || {};

                      return (

                        <button
                          key={item.run_id}
                          type="button"
                          style={notificationStyles.notification}
                          onClick={handleNotificationClick}
                          onMouseEnter={(event) => {
                            event.currentTarget.style.background = "#f2f0e9";
                          }}
                          onMouseLeave={(event) => {
                            event.currentTarget.style.background = "transparent";
                          }}
                        >

                          <div style={notificationStyles.notificationIcon}>
                            <AlertTriangle size={18} />
                          </div>


                          <div style={notificationStyles.notificationContent}>

                            <h4 style={notificationStyles.notificationTitle}>
                              Human approval required
                            </h4>

                            <p style={notificationStyles.notificationDescription}>
                              {formatAction(item.recommended_action)}
                            </p>

                            <p
                              style={{
                                ...notificationStyles.notificationDescription,
                                marginTop: "5px",
                              }}
                            >
                              Incident: {incident.url || incident.URL || "HTTP request"}
                            </p>

                            <div style={notificationStyles.notificationMeta}>

                              <span style={notificationStyles.severity}>
                                {item.severity || "Pending review"} severity
                              </span>

                              <span>
                                {formatNotificationDate(item.created_at)}
                              </span>

                            </div>

                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                marginTop: "10px",
                                color: "#91765c",
                                fontSize: "10px",
                                fontWeight: 600,
                              }}
                            >
                              Review in Response Center
                              <ArrowUpRight size={12} />
                            </div>

                          </div>

                        </button>

                      );

                    })

                  ) : (

                    !notificationError && (

                      <div style={notificationStyles.empty}>

                        <div style={notificationStyles.emptyIcon}>
                          <Check size={21} />
                        </div>

                        <h4 style={notificationStyles.emptyTitle}>
                          You're all caught up
                        </h4>

                        <p style={notificationStyles.emptyDescription}>
                          No pending human approvals right now.
                          SENTINEL will notify you when an incident
                          requires your review.
                        </p>

                      </div>

                    )

                  )}


                  <div style={notificationStyles.footer}>
                    AUTOMATICALLY UPDATED EVERY 5 SECONDS
                  </div>

                </div>

              )}

            </div>


            <div className="topbar-date">
              SECURITY CONSOLE
            </div>

          </div>

        </header>


        {/* ======================================
            OVERVIEW PAGE
        ====================================== */}

        {activePage === "Overview" ? (

          <div className="dashboard">


            {/* WELCOME SECTION */}

            <section className="welcome-section">

              <div>

                <p className="eyebrow">
                  SECURITY OPERATIONS CENTER
                </p>

                <h1>Overview Dashboard</h1>

                <p className="welcome-description">
                  Monitor network activity, identify anomalies, and manage
                  security incidents from one place.
                </p>

              </div>


              <div className="date-label">

                <Clock3 size={15} />

                Live ML monitoring

              </div>

            </section>


            {/* LIVE METRICS */}

            <section className="metrics-grid">

              {metrics.map(
                ({ label, value, description, icon: Icon }) => (

                  <article className="metric-card" key={label}>

                    <div className="metric-top">

                      <span>{label}</span>

                      <div className="metric-icon">
                        <Icon size={19} />
                      </div>

                    </div>

                    <h2>{value}</h2>

                    <p>{description}</p>

                  </article>

                )
              )}

            </section>


            {/* DASHBOARD CHARTS AND RISK PANEL */}

            <section className="dashboard-grid">


              {/* TRAFFIC ANALYSIS */}

              <article className="panel activity-panel">

                <div className="panel-heading">

                  <div>

                    <p className="eyebrow">
                      TRAFFIC ANALYSIS
                    </p>

                    <h2>Detection Activity</h2>

                  </div>

                  <span className="panel-tag">
                    LIVE RESULTS
                  </span>

                </div>


                <div className="chart-content">

                  <div className="donut-chart">

                    {dashboardStats.total_requests > 0 ? (

                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >

                        <PieChart>

                          <Pie
                            data={trafficData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius="69%"
                            outerRadius="90%"
                            paddingAngle={3}
                            stroke="none"
                          >

                            {trafficData.map((entry) => (

                              <Cell
                                key={entry.name}
                                fill={entry.color}
                              />

                            ))}

                          </Pie>

                          <Tooltip />

                        </PieChart>

                      </ResponsiveContainer>

                    ) : (

                      <div className="chart-center">
                        <strong>0</strong>
                        <span>REQUESTS</span>
                      </div>

                    )}


                    {dashboardStats.total_requests > 0 && (

                      <div className="chart-center">

                        <strong>
                          {dashboardStats.total_requests.toLocaleString("en-IN")}
                        </strong>

                        <span>REQUESTS</span>

                      </div>

                    )}

                  </div>


                  {/* CHART LEGEND */}

                  <div className="chart-legend">

                    {trafficData.map((item) => (

                      <div
                        className="legend-item"
                        key={item.name}
                      >

                        <span
                          className="legend-dot"
                          style={{ background: item.color }}
                        />

                        <div>

                          <span>{item.name}</span>

                          <strong>
                            {item.value.toLocaleString("en-IN")}
                          </strong>

                        </div>

                      </div>

                    ))}

                  </div>

                </div>


                <div className="panel-footer">

                  <span>Classification distribution</span>

                  <span>
                    {dashboardStats.total_requests.toLocaleString("en-IN")}
                    {" "}evaluated requests
                  </span>

                </div>

              </article>


              {/* CURRENT RISK */}

              <article className="panel risk-panel">

                <div className="panel-heading">

                  <div>

                    <p className="eyebrow">
                      NETWORK SECURITY
                    </p>

                    <h2>Current Risk</h2>

                  </div>

                  <div className="risk-icon">
                    <AlertTriangle size={19} />
                  </div>

                </div>


                <div className="risk-number">
                  {dashboardStats.anomaly_rate}%
                </div>


                <p className="risk-description">
                  of analyzed requests were classified as anomalous by the
                  ML model.
                </p>


                <div className="risk-track">

                  <div
                    className="risk-fill"
                    style={{
                      width: `${Math.min(
                        dashboardStats.anomaly_rate,
                        100
                      )}%`,
                    }}
                  />

                </div>


                <div className="risk-details">

                  <span>Predicted anomalies</span>

                  <strong>
                    {dashboardStats.anomalous_requests.toLocaleString("en-IN")}
                    {" / "}
                    {dashboardStats.total_requests.toLocaleString("en-IN")}
                  </strong>

                </div>


                <div className="risk-note">

                  <CircleDot size={15} />

                  <span>
                    Predictions indicate potential anomalies, not verified
                    attacks.
                  </span>

                </div>

              </article>

            </section>


            {/* RECENT INCIDENTS / SAMPLE ANALYSIS */}

            <section className="panel incidents-panel">

              <div className="panel-heading">

                <div>

                  <p className="eyebrow">
                    SECURITY MONITORING
                  </p>

                  <h2>Live ML Analysis</h2>

                </div>


                <button
                  className="text-button"
                  onClick={() => setActivePage("Threat Detection")}
                >
                  Open threat detection <ArrowUpRight size={15} />
                </button>

              </div>


              <div className="empty-incidents">

                <div className="empty-icon">
                  <ShieldCheck size={24} />
                </div>


                <h3>Test SENTINEL Threat Detection</h3>


                <p>
                  Send a sample HTTP request to the connected ML model and
                  view its actual prediction.
                </p>


                <button
                  className="back-button"
                  onClick={handleAnalyzeTraffic}
                  disabled={loading}
                >

                  {loading
                    ? "Analyzing Traffic..."
                    : "Analyze Sample Traffic"}

                </button>


                {/* API ERROR */}

                {apiError && (

                  <div
                    role="alert"
                    style={{
                      marginTop: "20px",
                      padding: "14px",
                      borderRadius: "8px",
                      background: "#fce8e6",
                      color: "#a33a32",
                      textAlign: "left",
                    }}
                  >

                    <strong>API Connection Error</strong>

                    <p>{apiError}</p>

                    <p>
                      Check that your FastAPI backend is running on
                      port 8000.
                    </p>

                  </div>

                )}


                {/* DASHBOARD STATISTICS ERROR */}

                {statsError && (

                  <div
                    role="alert"
                    style={{
                      marginTop: "15px",
                      color: "#a33a32",
                    }}
                  >
                    Dashboard statistics: {statsError}
                  </div>

                )}


                {/* LIVE ML PREDICTION */}

                {analysisResult && (

                  <div
                    style={{
                      marginTop: "24px",
                      padding: "20px",
                      border: "1px solid #d8d3c8",
                      borderRadius: "10px",
                      textAlign: "left",
                      width: "100%",
                      maxWidth: "480px",
                      boxSizing: "border-box",
                      background: "#fff",
                    }}
                  >

                    <p className="eyebrow">
                      LIVE ML PREDICTION
                    </p>


                    <h3
                      style={{
                        color:
                          analysisResult.prediction === "anomalous"
                            ? "#a66e55"
                            : "#71816a",
                        marginBottom: "16px",
                        textTransform: "uppercase",
                      }}
                    >
                      {analysisResult.prediction}
                    </h3>


                    <p>
                      <strong>Anomaly Score:</strong>{" "}
                      {(analysisResult.anomaly_score * 100).toFixed(2)}%
                    </p>


                    <p>
                      <strong>Decision Threshold:</strong>{" "}
                      {analysisResult.decision_threshold.toFixed(4)}
                    </p>


                    <p>
                      <strong>Model:</strong>{" "}
                      {analysisResult.model_name}
                    </p>


                    <p>
                      <strong>Model Version:</strong>{" "}
                      {analysisResult.model_version}
                    </p>


                    <p>
                      <strong>Source IP:</strong>{" "}
                      {analysisResult.source_ip || "Not available"}
                    </p>


                    <p>
                      <strong>Destination Port:</strong>{" "}
                      {analysisResult.destination_port ?? "Not available"}
                    </p>


                    <p>
                      <strong>Investigation Clues:</strong>{" "}
                      {analysisResult.investigation_clues?.length
                        ? analysisResult.investigation_clues.join(", ")
                        : "None detected"}
                    </p>


                    <p
                      style={{
                        marginTop: "14px",
                        fontSize: "12px",
                        color: "#777",
                      }}
                    >
                      {analysisResult.status_note}
                    </p>

                  </div>

                )}

              </div>

            </section>


            {/* MODEL INFORMATION */}

            <section
              className="panel"
              style={{ marginTop: "24px", padding: "24px" }}
            >

              <div className="panel-heading">

                <div>

                  <p className="eyebrow">
                    MACHINE LEARNING ENGINE
                  </p>

                  <h2>Model Information</h2>

                </div>

                <button
                  className="text-button"
                  onClick={fetchDashboardStats}
                  disabled={statsLoading}
                >
                  <RefreshCw
                    size={15}
                    className={statsLoading ? "audit-spinning" : ""}
                  />
                  Refresh
                </button>

              </div>


              <div className="risk-details">
                <span>Model Name</span>
                <strong>
                  {dashboardStats.model_name || "Awaiting first analysis"}
                </strong>
              </div>


              <div className="risk-details">
                <span>Model Version</span>
                <strong>
                  {dashboardStats.model_version || "Not available"}
                </strong>
              </div>


              <div className="risk-details">
                <span>Decision Threshold</span>
                <strong>
                  {dashboardStats.decision_threshold !== null
                    ? dashboardStats.decision_threshold.toFixed(4)
                    : "Not available"}
                </strong>
              </div>


              <div className="risk-details">
                <span>Last Analyzed</span>
                <strong>
                  {formatLastAnalyzed(
                    dashboardStats.last_analyzed_at
                  )}
                </strong>
              </div>

            </section>


            {/* FOOTER */}

            <footer className="dashboard-footer">

              <span>
                SENTINEL · AGENTIC AI THREAT DETECTION & RESPONSE
              </span>

              <span>
                ML ENGINE ·{" "}
                {dashboardStats.model_name || "LOGISTIC REGRESSION"}{" "}
                {dashboardStats.model_version
                  ? `v${dashboardStats.model_version}`
                  : ""}
              </span>

            </footer>

          </div>


        ) : activePage === "Threat Detection" ? (


          <ThreatDetection
            onInvestigationRequested={handleInvestigationRequest}
          />


        ) : activePage === "Investigation" ? (


          <Investigation
            incident={selectedIncident}
            onBack={() => setActivePage("Threat Detection")}
          />


        ) : activePage === "Response Center" ? (


          <ResponseCenter />


        ) : activePage === "Audit Logs" ? (


          <AuditLogs />


        ) : (


          <div className="placeholder-page">

            <p className="eyebrow">
              SENTINEL WORKSPACE
            </p>

            <h1>{activePage}</h1>

            <p>
              This section will be implemented and connected to the
              corresponding backend workflow.
            </p>

            <button
              className="back-button"
              onClick={() => setActivePage("Overview")}
            >
              Return to Overview
            </button>

          </div>

        )}

      </main>

    </div>

  );

}


export default App;
