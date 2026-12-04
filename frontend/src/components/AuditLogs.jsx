
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ScrollText,
  RefreshCw,
  Search,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  Activity,
  AlertCircle,
} from "lucide-react";

import { getResponseCenter } from "../services/api";

function formatDate(value) {
  if (!value) return "Timestamp unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getDecisionLabel(record) {
  const decision = String(record?.decision || "").toLowerCase();

  if (decision === "approve") return "Approved";
  if (decision === "reject") return "Rejected";

  const status = String(record?.action_status || "").toLowerCase();

  if (status === "simulated_success") return "Simulation completed";
  if (status === "rejected_by_analyst") return "Rejected by analyst";
  if (status === "awaiting_human_approval") return "Awaiting approval";
  if (status === "escalated_for_review") return "Escalated for review";
  if (status === "investigation_recommended") return "Investigation recommended";

  return record?.action_status || "Recorded";
}

function getEventType(event) {
  const value =
    typeof event === "string"
      ? event.toLowerCase()
      : JSON.stringify(event || {}).toLowerCase();

  if (value.includes("analystdecision=approve") || value.includes("approved")) {
    return "approval";
  }

  if (value.includes("analystdecision=reject") || value.includes("rejected")) {
    return "rejection";
  }

  if (value.includes("simulated_success") || value.includes("simulation")) {
    return "simulation";
  }

  return "investigation";
}

function getEventText(event) {
  if (typeof event === "string") return event;

  if (!event || typeof event !== "object") {
    return "Audit event recorded.";
  }

  return (
    event.message ||
    event.description ||
    event.event ||
    event.action ||
    JSON.stringify(event)
  );
}

function getEventTimestamp(event, record) {
  if (event && typeof event === "object") {
    return (
      event.timestamp ||
      event.created_at ||
      event.datetime ||
      record?.decision_timestamp ||
      record?.created_at
    );
  }

  if (typeof event === "string") {
    const match = event.match(
      /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?/
    );

    if (match) return match[0];
  }

  return record?.decision_timestamp || record?.created_at;
}

function AuditLogs() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchAuditLogs = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getResponseCenter();

      const history = Array.isArray(data?.history)
        ? data.history
        : [];

      setRecords(history);
    } catch (err) {
      console.error("SENTINEL Audit Logs Error:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to retrieve audit records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const auditEvents = useMemo(() => {
    return records
      .flatMap((record, recordIndex) => {
        const events = Array.isArray(record?.audit_log)
          ? record.audit_log
          : [];

        return events.map((event, eventIndex) => ({
          id: `${record.run_id || recordIndex}-${eventIndex}`,
          event,
          record,
          text: getEventText(event),
          timestamp: getEventTimestamp(event, record),
          type: getEventType(event),
        }));
      })
      .sort((a, b) => {
        const dateA = new Date(a.timestamp || 0).getTime();
        const dateB = new Date(b.timestamp || 0).getTime();

        return dateB - dateA;
      });
  }, [records]);

  const filteredEvents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return auditEvents;

    return auditEvents.filter((item) => {
      const searchableText = [
        item.text,
        item.type,
        item.record?.run_id,
        item.record?.recommended_action,
        item.record?.action_status,
        item.record?.incident?.prediction,
        item.record?.incident?.source_ip,
        item.record?.severity,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [auditEvents, searchTerm]);

  const approvalCount = records.filter(
    (record) => String(record?.decision).toLowerCase() === "approve"
  ).length;

  const rejectionCount = records.filter(
    (record) => String(record?.decision).toLowerCase() === "reject"
  ).length;

  const simulationCount = records.filter(
    (record) =>
      String(record?.action_status).toLowerCase() === "simulated_success"
  ).length;

  const getEventIcon = (type) => {
    if (type === "approval") return CheckCircle2;
    if (type === "rejection") return XCircle;
    if (type === "simulation") return ShieldCheck;
    return Activity;
  };

  const getEventClass = (type) => {
    if (type === "approval") return "audit-event-approved";
    if (type === "rejection") return "audit-event-rejected";
    if (type === "simulation") return "audit-event-simulation";
    return "audit-event-investigation";
  };

  return (
    <div className="audit-page">
      <section className="audit-heading">
        <div>
          <p className="eyebrow">SECURITY OPERATIONS CENTER</p>
          <h1>Audit Logs</h1>
          <p className="audit-description">
            Review investigation activity, analyst decisions, and recorded
            simulated response events across SENTINEL.
          </p>
        </div>

        <button
          className="audit-refresh-button"
          onClick={() => fetchAuditLogs(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={15}
            className={refreshing ? "audit-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh Logs"}
        </button>
      </section>

      <section className="audit-metrics">
        <article className="audit-metric-card">
          <div className="audit-metric-top">
            <span>Total Audit Events</span>
            <ScrollText size={19} />
          </div>
          <h2>{auditEvents.length}</h2>
          <p>Recorded workflow events</p>
        </article>

        <article className="audit-metric-card">
          <div className="audit-metric-top">
            <span>Approved Decisions</span>
            <CheckCircle2 size={19} />
          </div>
          <h2>{approvalCount}</h2>
          <p>Analyst approvals</p>
        </article>

        <article className="audit-metric-card">
          <div className="audit-metric-top">
            <span>Rejected Decisions</span>
            <XCircle size={19} />
          </div>
          <h2>{rejectionCount}</h2>
          <p>Analyst rejections</p>
        </article>

        <article className="audit-metric-card">
          <div className="audit-metric-top">
            <span>Simulated Actions</span>
            <ShieldCheck size={19} />
          </div>
          <h2>{simulationCount}</h2>
          <p>Completed simulations</p>
        </article>
      </section>

      <section className="audit-panel">
        <div className="audit-panel-heading">
          <div>
            <p className="eyebrow">SYSTEM RECORDS</p>
            <h2>Activity Timeline</h2>
            <p>
              Audit events are retrieved from SENTINEL's Response Center
              records.
            </p>
          </div>

          <span className="audit-count">
            {filteredEvents.length} EVENTS
          </span>
        </div>

        <div className="audit-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search events, actions, IP addresses..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="audit-state">
            <RefreshCw size={22} className="audit-spinning" />
            <h3>Loading Audit Records</h3>
            <p>Retrieving recorded SENTINEL events...</p>
          </div>
        ) : error ? (
          <div className="audit-state audit-error">
            <AlertCircle size={25} />
            <h3>Unable to Load Audit Logs</h3>
            <p>{error}</p>
            <button onClick={() => fetchAuditLogs()}>
              Try Again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="audit-state">
            <div className="audit-empty-icon">
              <ScrollText size={25} />
            </div>
            <h3>
              {searchTerm ? "No Matching Events" : "No Audit Events Yet"}
            </h3>
            <p>
              {searchTerm
                ? "Try another search term."
                : "Investigation and response events will appear here when they are recorded."}
            </p>
          </div>
        ) : (
          <div className="audit-timeline">
            {filteredEvents.map((item) => {
              const EventIcon = getEventIcon(item.type);
              const incident = item.record?.incident || {};

              return (
                <article className="audit-event" key={item.id}>
                  <div
                    className={`audit-event-icon ${getEventClass(item.type)}`}
                  >
                    <EventIcon size={18} />
                  </div>

                  <div className="audit-event-content">
                    <div className="audit-event-header">
                      <div>
                        <span className="audit-event-category">
                          {item.type.replace("-", " ").toUpperCase()}
                        </span>
                        <h3>
                          {item.record?.recommended_action
                            ? item.record.recommended_action.replaceAll(
                                "_",
                                " "
                              )
                            : "SENTINEL Workflow Event"}
                        </h3>
                      </div>

                      <span
                        className={`audit-status ${getEventClass(item.type)}`}
                        >
                        {item.type === "approval"
                            ? "Approved"
                            : item.type === "rejection"
                            ? "Rejected"
                            : item.type === "simulation"
                            ? "Simulation"
                            : "Investigation"}
                        </span>
                    </div>

                    <p className="audit-event-description">{item.text}</p>

                    <div className="audit-event-details">
                      <span>
                        <Clock3 size={13} />
                        {formatDate(item.timestamp)}
                      </span>

                      {item.record?.severity && (
                        <span>
                          Severity: {item.record.severity}
                        </span>
                      )}

                      {incident?.prediction && (
                        <span>
                          Prediction: {incident.prediction}
                        </span>
                      )}

                      {incident?.source_ip && (
                        <span>
                          Source IP: {incident.source_ip}
                        </span>
                      )}
                    </div>

                    {item.record?.run_id && (
                      <div className="audit-run-id">
                        Run ID: {item.record.run_id}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="audit-safety-note">
        <ShieldCheck size={17} />
        <p>
          Audit records reflect events stored by the current SENTINEL backend.
          Simulated response actions do not modify real firewall rules,
          network configurations, or system settings.
        </p>
      </div>

      <footer className="dashboard-footer">
        <span>SENTINEL · SECURITY AUDIT</span>
        <span>HUMAN-IN-THE-LOOP · SIMULATED SOAR</span>
      </footer>
    </div>
  );
}

export default AuditLogs;
