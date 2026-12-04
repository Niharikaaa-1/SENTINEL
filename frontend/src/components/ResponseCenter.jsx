
import { useCallback, useEffect, useState } from "react";

import {
  ShieldCheck,
  Clock3,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  History,
  Server,
  ShieldAlert,
  CircleDot,
} from "lucide-react";

import {
  getResponseCenter,
  submitResponseDecision,
} from "../services/api";


const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};


const getActionLabel = (action) => {
  const labels = {
    investigate: "Further Investigation",
    simulate_ip_quarantine: "Simulated IP Quarantine",
    simulate_port_block: "Simulated Port Blocking",
    escalate_for_review: "Escalation for Review",
  };

  return labels[action] || action || "Not specified";
};


const getStatusLabel = (status) => {
  const labels = {
    investigation_recommended: "Investigation Recommended",
    awaiting_human_approval: "Awaiting Human Approval",
    approved_for_simulation: "Approved for Simulation",
    rejected_by_analyst: "Rejected by Analyst",
    simulated_success: "Simulation Completed",
    escalated_for_review: "Escalated for Review",
    escalated_missing_metadata: "Missing Required Metadata",
  };

  return labels[status] || status || "Unknown";
};


const getStatusColor = (status) => {
  if (status === "simulated_success") {
    return "#71816a";
  }

  if (
    status === "awaiting_human_approval" ||
    status === "approved_for_simulation"
  ) {
    return "#a77b42";
  }

  if (
    status === "rejected_by_analyst" ||
    status === "escalated_for_review" ||
    status === "escalated_missing_metadata"
  ) {
    return "#a66e55";
  }

  return "#85816f";
};


const getSeverityColor = (severity) => {
  const colors = {
    low: "#71816a",
    medium: "#a77b42",
    high: "#b66b4e",
    critical: "#a33a32",
  };

  return colors[severity] || "#85816f";
};


function ResponseCenter() {
  const [pending, setPending] = useState([]);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [processingRunId, setProcessingRunId] = useState(null);


  // ==========================================
  // LOAD RESPONSE CENTER DATA
  // ==========================================

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getResponseCenter();

      setPending(
        Array.isArray(data.pending) ? data.pending : []
      );

      setHistory(
        Array.isArray(data.history) ? data.history : []
      );

    } catch (err) {
      console.error("Response Center API Error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to retrieve Response Center data."
      );

    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    loadData();
  }, [loadData]);


  // ==========================================
  // ANALYST APPROVAL / REJECTION
  // ==========================================

  const handleDecision = async (runId, decision) => {
    setProcessingRunId(runId);
    setError("");
    setNotice("");

    try {
      await submitResponseDecision(runId, decision);

      setNotice(
        decision === "approve"
          ? "Analyst approval recorded. The simulated response has been processed."
          : "Analyst rejection recorded. No simulated response was performed."
      );

      await loadData();

    } catch (err) {
      console.error("Response Decision Error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to submit the analyst decision."
      );

    } finally {
      setProcessingRunId(null);
    }
  };


  // ==========================================
  // METRICS
  // ==========================================

  const simulatedCount = history.filter(
    (item) => item.action_status === "simulated_success"
  ).length;

  const completedCount = history.filter(
    (item) =>
      item.action_status === "simulated_success" ||
      item.action_status === "rejected_by_analyst"
  ).length;


  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="dashboard">

      {/* PAGE HEADER */}

      <section className="welcome-section">

        <div>
          <p className="eyebrow">
            SECURITY OPERATIONS CENTER
          </p>

          <h1>Response Center</h1>

          <p className="welcome-description">
            Review AI response recommendations, manage analyst
            approvals, and monitor simulated SOAR actions.
          </p>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={loadData}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
          }}
        >
          <RefreshCw
            size={16}
            className={loading ? "response-spin" : ""}
          />

          {loading ? "Refreshing..." : "Refresh Data"}
        </button>

      </section>


      {/* API ERROR */}

      {error && (
        <div
          role="alert"
          style={{
            padding: "15px 18px",
            marginBottom: "20px",
            borderRadius: "8px",
            background: "#fce8e6",
            color: "#a33a32",
            border: "1px solid #e8c4bd",
          }}
        >
          <strong>Response Center Error</strong>
          <p style={{ marginTop: "6px" }}>{error}</p>
        </div>
      )}


      {/* SUCCESS NOTICE */}

      {notice && (
        <div
          role="status"
          style={{
            padding: "15px 18px",
            marginBottom: "20px",
            borderRadius: "8px",
            background: "#edf1e9",
            color: "#52684b",
            border: "1px solid #cbd6c3",
          }}
        >
          <CheckCircle2
            size={17}
            style={{
              display: "inline-block",
              verticalAlign: "middle",
              marginRight: "8px",
            }}
          />

          {notice}
        </div>
      )}


      {/* RESPONSE METRICS */}

      <section className="metrics-grid">

        <article className="metric-card">
          <div className="metric-top">
            <span>Pending Approvals</span>

            <div className="metric-icon">
              <Clock3 size={19} />
            </div>
          </div>

          <h2>{pending.length}</h2>

          <p>Awaiting analyst decisions</p>
        </article>


        <article className="metric-card">
          <div className="metric-top">
            <span>Total Recommendations</span>

            <div className="metric-icon">
              <ShieldAlert size={19} />
            </div>
          </div>

          <h2>{history.length}</h2>

          <p>Recorded investigation responses</p>
        </article>


        <article className="metric-card">
          <div className="metric-top">
            <span>Simulated Actions</span>

            <div className="metric-icon">
              <Activity size={19} />
            </div>
          </div>

          <h2>{simulatedCount}</h2>

          <p>Simulations completed</p>
        </article>


        <article className="metric-card">
          <div className="metric-top">
            <span>Completed Decisions</span>

            <div className="metric-icon">
              <CheckCircle2 size={19} />
            </div>
          </div>

          <h2>{completedCount}</h2>

          <p>Approved simulations or rejections</p>
        </article>

      </section>


      {/* PENDING APPROVALS */}

      <section className="panel" style={{ marginBottom: "24px" }}>

        <div className="panel-heading">
          <div>
            <p className="eyebrow">
              HUMAN-IN-THE-LOOP
            </p>

            <h2>Pending Approvals</h2>
          </div>

          <span className="panel-tag">
            {pending.length} PENDING
          </span>
        </div>


        {loading && history.length === 0 ? (

          <div className="response-empty">
            Loading response records...
          </div>

        ) : pending.length === 0 ? (

          <div className="response-empty">

            <div className="response-empty-icon">
              <ShieldCheck size={25} />
            </div>

            <h3>No Pending Approvals</h3>

            <p>
              There are currently no proposed disruptive actions
              awaiting analyst approval.
            </p>

            <span>
              Recommendations requiring further investigation
              or escalation do not need simulated-action approval.
            </span>

          </div>

        ) : (

          <div className="response-card-list">

            {pending.map((item) => (

              <article
                key={item.run_id}
                className="response-item"
              >

                <div className="response-item-header">

                  <div>
                    <p className="eyebrow">
                      RESPONSE REQUEST
                    </p>

                    <h3>
                      {getActionLabel(item.recommended_action)}
                    </h3>
                  </div>

                  <span
                    className="response-status"
                    style={{
                      color: getStatusColor(item.action_status),
                    }}
                  >
                    {getStatusLabel(item.action_status)}
                  </span>

                </div>


                <div className="response-details-grid">

                  <div>
                    <span>Severity</span>

                    <strong
                      style={{
                        color: getSeverityColor(item.severity),
                        textTransform: "uppercase",
                      }}
                    >
                      {item.severity || "Unknown"}
                    </strong>
                  </div>


                  <div>
                    <span>Prediction</span>

                    <strong>
                      {item.incident?.prediction || "Unavailable"}
                    </strong>
                  </div>


                  <div>
                    <span>Source IP</span>

                    <strong>
                      {item.incident?.source_ip || "Unavailable"}
                    </strong>
                  </div>


                  <div>
                    <span>Destination Port</span>

                    <strong>
                      {item.incident?.destination_port ?? "Unavailable"}
                    </strong>
                  </div>

                </div>


                <p className="response-reasoning">
                  {item.response_reasoning}
                </p>


                <div className="response-meta">
                  <span>
                    <Clock3 size={14} />
                    {formatDate(item.created_at)}
                  </span>

                  <span>
                    Run ID: {item.run_id}
                  </span>
                </div>


                <div className="response-actions">

                  <button
                    type="button"
                    className="response-approve-button"
                    disabled={processingRunId !== null}
                    onClick={() =>
                      handleDecision(item.run_id, "approve")
                    }
                  >
                    <CheckCircle2 size={16} />

                    {processingRunId === item.run_id
                      ? "Processing..."
                      : "Approve Simulation"}
                  </button>


                  <button
                    type="button"
                    className="response-reject-button"
                    disabled={processingRunId !== null}
                    onClick={() =>
                      handleDecision(item.run_id, "reject")
                    }
                  >
                    <XCircle size={16} />
                    Reject
                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>


      {/* RESPONSE HISTORY */}

      <section className="panel">

        <div className="panel-heading">

          <div>
            <p className="eyebrow">
              RESPONSE RECORDS
            </p>

            <h2>Response History</h2>
          </div>

          <div className="risk-icon">
            <History size={19} />
          </div>

        </div>


        {loading && history.length === 0 ? (

          <div className="response-empty">
            Loading response history...
          </div>

        ) : history.length === 0 ? (

          <div className="response-empty">

            <div className="response-empty-icon">
              <History size={24} />
            </div>

            <h3>No Response History Yet</h3>

            <p>
              Completed investigations will appear here with their
              recommendations and response statuses.
            </p>

          </div>

        ) : (

          <div className="response-history-list">

            {history.map((item) => (

              <article
                className="response-history-item"
                key={item.run_id}
              >

                <div className="response-history-icon">
                  {item.action_status === "simulated_success" ? (
                    <CheckCircle2 size={19} />
                  ) : item.action_status === "rejected_by_analyst" ? (
                    <XCircle size={19} />
                  ) : (
                    <CircleDot size={19} />
                  )}
                </div>


                <div className="response-history-content">

                  <div className="response-history-heading">

                    <h3>
                      {getActionLabel(item.recommended_action)}
                    </h3>

                    <span
                      className="response-status"
                      style={{
                        color: getStatusColor(item.action_status),
                      }}
                    >
                      {getStatusLabel(item.action_status)}
                    </span>

                  </div>


                  <p>
                    {item.response_reasoning ||
                      "No response reasoning was provided."}
                  </p>


                  <div className="response-meta">

                    <span>
                      <Clock3 size={14} />
                      {formatDate(item.created_at)}
                    </span>

                    <span>
                      Severity: {item.severity || "Unknown"}
                    </span>

                  </div>


                  {item.simulated_response?.message && (

                    <div className="simulation-result">

                      <Server size={16} />

                      <div>
                        <strong>Simulation Result</strong>

                        <p>
                          {item.simulated_response.message}
                        </p>

                        <span>
                          Simulation only. No actual network
                          configuration was changed.
                        </span>
                      </div>

                    </div>

                  )}


                  {item.decision && (

                    <div className="response-decision-info">

                      <strong>
                        Analyst decision: {item.decision.toUpperCase()}
                      </strong>

                      {item.decision_timestamp && (
                        <span>
                          {formatDate(item.decision_timestamp)}
                        </span>
                      )}

                    </div>

                  )}


                  <details className="response-audit-details">

                    <summary>
                      View Audit Trail
                    </summary>

                    <ul>
                      {(item.audit_log || []).map((entry, index) => (
                        <li key={`${item.run_id}-${index}`}>
                          {entry}
                        </li>
                      ))}
                    </ul>

                  </details>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>


      {/* SAFETY NOTICE */}

      <div className="response-safety-note">

        <AlertTriangle size={16} />

        <p>
          All response actions in SENTINEL are simulations.
          No real firewall rules, network configurations, or
          system settings are modified. Human approval is required
          before any simulated disruptive response.
        </p>

      </div>


      {/* FOOTER */}

      <footer className="dashboard-footer">

        <span>
          SENTINEL · RESPONSE MANAGEMENT
        </span>

        <span>
          HUMAN-IN-THE-LOOP · SIMULATED SOAR
        </span>

      </footer>

    </div>
  );
}


export default ResponseCenter;
