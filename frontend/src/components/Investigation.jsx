
import { useState } from "react";
import {
  Search,
  BrainCircuit,
  ShieldAlert,
  FileSearch,
  ClipboardList,
  ShieldCheck,
  LoaderCircle,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";

import { investigateIncident } from "../services/api";

// ==========================================
// TEXT FORMATTING HELPERS
// ==========================================

// Render inline Markdown such as **bold text**
function renderInlineText(text) {
  if (typeof text !== "string") return text;

  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          style={{
            background: "#eee9e0",
            padding: "2px 5px",
            borderRadius: "4px",
            fontSize: "0.9em",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return part;
  });
}

// Render paragraphs, Markdown headings and lists

function FormattedText({ content }) {
  if (!content) {
    return <p>No information available.</p>;
  }

  const lines = String(content).split("\n");
  const elements = [];

  let bulletItems = [];
  let numberedItems = [];
  let numberCounter = 0;

  const flushLists = () => {
    if (bulletItems.length > 0) {
      elements.push(
        <ul
          key={`ul-${elements.length}`}
          style={{
            paddingLeft: "22px",
            margin: "10px 0 16px",
            lineHeight: 1.8,
          }}
        >
          {bulletItems.map((item, index) => (
            <li key={index} style={{ marginBottom: "7px" }}>
              {renderInlineText(item)}
            </li>
          ))}
        </ul>
      );

      bulletItems = [];
    }

    if (numberedItems.length > 0) {
      elements.push(
        <div
          key={`ol-${elements.length}`}
          style={{
            margin: "10px 0 16px",
            lineHeight: 1.8,
          }}
        >
          {numberedItems.map((item, index) => (
            <p key={index} style={{ marginBottom: "7px" }}>
              <strong>{item.number}.</strong>{" "}
              {renderInlineText(item.text)}
            </p>
          ))}
        </div>
      );

      numberedItems = [];
    }
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushLists();
      return;
    }

    if (line.startsWith("### ")) {
      flushLists();

      elements.push(
        <h4
          key={index}
          style={{
            fontSize: "14px",
            fontWeight: 700,
            margin: "18px 0 8px",
            color: "#50463d",
          }}
        >
          {renderInlineText(line.slice(4))}
        </h4>
      );

      return;
    }

    if (line.startsWith("## ")) {
      flushLists();

      elements.push(
        <h3
          key={index}
          style={{
            fontSize: "16px",
            fontWeight: 700,
            margin: "18px 0 9px",
            color: "#50463d",
          }}
        >
          {renderInlineText(line.slice(3))}
        </h3>
      );

      return;
    }

    if (line.startsWith("# ")) {
      flushLists();

      elements.push(
        <h3
          key={index}
          style={{
            fontSize: "17px",
            fontWeight: 700,
            margin: "18px 0 9px",
            color: "#50463d",
          }}
        >
          {renderInlineText(line.slice(2))}
        </h3>
      );

      return;
    }

    if (/^[-*]\s+/.test(line)) {
      flushLists();

      bulletItems.push(line.replace(/^[-*]\s+/, ""));
      return;
    }

    if (/^\d+[.)]\s+/.test(line)) {
      flushLists();

      numberCounter++;

      numberedItems.push({
        number: numberCounter,
        text: line.replace(/^\d+[.)]\s+/, ""),
      });

      return;
    }

    flushLists();

    elements.push(
      <p
        key={index}
        style={{
          margin: "8px 0",
          lineHeight: 1.8,
          color: "#62594f",
          fontSize: "14px",
        }}
      >
        {renderInlineText(line)}
      </p>
    );
  });

  flushLists();

  return <div>{elements}</div>;
}


// Extract readable text from the LLM assessment
function getAssessmentText(assessment) {
  if (!assessment) return "No LLM assessment available.";

  if (typeof assessment === "string") {
    try {
      const parsed = JSON.parse(assessment);

      return (
        parsed.summary ||
        parsed.assessment ||
        parsed.message ||
        assessment
      );
    } catch {
      return assessment;
    }
  }

  if (typeof assessment === "object") {
    return (
      assessment.summary ||
      assessment.assessment ||
      assessment.message ||
      "No assessment summary available."
    );
  }

  return String(assessment);
}

// ==========================================
// INVESTIGATION COMPONENT
// ==========================================

function Investigation({ incident, onBack }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Run the AI investigation
  const handleInvestigation = async () => {
    if (!incident) {
      setError("No ML incident is available. Analyze traffic first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await investigateIncident(incident);
      setResult(response);
    } catch (err) {
      console.error("SENTINEL investigation error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to complete the investigation."
      );
    } finally {
      setLoading(false);
    }
  };

  const severityColor = {
    low: "#71816a",
    medium: "#b18a4b",
    high: "#a66e55",
    critical: "#a33a32",
  };

  const actionLabel = (action) => {
    if (!action) return "Not available";

    return action
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // Reusable report section
  const Section = ({ title, icon: Icon, children }) => (
    <section className="panel" style={{ padding: "24px" }}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">INVESTIGATION REPORT</p>
          <h2>{title}</h2>
        </div>

        <div className="metric-icon">
          <Icon size={20} />
        </div>
      </div>

      <div
        style={{
          marginTop: "20px",
          fontFamily: "inherit",
          fontSize: "14px",
          color: "#62594f",
          overflowWrap: "anywhere",
        }}
      >
        {children}
      </div>
    </section>
  );

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="dashboard">

      {/* PAGE HEADER */}

      <section className="welcome-section">
        <div>
          <p className="eyebrow">SECURITY OPERATIONS CENTER</p>

          <h1>AI Investigation</h1>

          <p className="welcome-description">
            Examine detected anomalies through SENTINEL's
            LangGraph-powered investigation workflow.
          </p>
        </div>

        <div className="date-label">
          <BrainCircuit size={16} />
          Agentic AI Analysis
        </div>
      </section>

      {!incident ? (
        <section className="panel" style={{ padding: "35px" }}>
          <div className="empty-incidents">
            <Search size={38} />

            <h3>No incident selected</h3>

            <p>
              Go to Threat Detection, analyze HTTP traffic, and
              send the resulting ML prediction here.
            </p>

            <button className="back-button" onClick={onBack}>
              <ArrowLeft size={16} />
              Return to Threat Detection
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* SELECTED INCIDENT */}

          <Section title="Selected Incident" icon={ShieldAlert}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(160px, 1fr))",
                gap: "18px",
              }}
            >
              <div>
                <p className="eyebrow">ML PREDICTION</p>

                <h3
                  style={{
                    color:
                      incident.prediction === "anomalous"
                        ? "#a66e55"
                        : "#71816a",
                    textTransform: "uppercase",
                  }}
                >
                  {incident.prediction}
                </h3>
              </div>

              <div>
                <p className="eyebrow">ANOMALY SCORE</p>

                <h3>
                  {(incident.anomaly_score * 100).toFixed(2)}%
                </h3>
              </div>

              <div>
                <p className="eyebrow">SOURCE IP</p>
                <h3>{incident.source_ip || "Unavailable"}</h3>
              </div>

              <div>
                <p className="eyebrow">DESTINATION PORT</p>
                <h3>{incident.destination_port ?? "Unavailable"}</h3>
              </div>
            </div>

            <p
              style={{
                marginTop: "18px",
                fontSize: "12px",
                color: "#827a70",
                lineHeight: 1.7,
              }}
            >
              {incident.status_note}
            </p>
          </Section>

          {/* INVESTIGATION START BUTTON */}

          {!result && (
            <section
              className="panel"
              style={{ padding: "28px", marginTop: "22px" }}
            >
              <div className="empty-incidents">
                <BrainCircuit size={38} />

                <h3>Ready for AI Investigation</h3>

                <p>
                  SENTINEL will pass this ML incident through its
                  triage, evidence gathering, threat analysis and
                  response recommendation stages.
                </p>

                <button
                  className="back-button"
                  onClick={handleInvestigation}
                  disabled={loading}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "9px",
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} />
                      Investigating...
                    </>
                  ) : (
                    <>
                      <Search size={17} />
                      Run AI Investigation
                    </>
                  )}
                </button>
              </div>
            </section>
          )}

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              style={{
                marginTop: "20px",
                padding: "16px",
                borderRadius: "8px",
                background: "#fce8e6",
                color: "#a33a32",
              }}
            >
              <strong>Investigation Failed</strong>
              <p>{error}</p>
            </div>
          )}

          {/* INVESTIGATION RESULTS */}

          {result && (
            <>
              {/* LLM TRIAGE */}

              <section
                className="panel"
                style={{ padding: "24px", marginTop: "22px" }}
              >
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">LLM TRIAGE</p>
                    <h2>Incident Assessment</h2>
                  </div>

                  <div className="metric-icon">
                    <AlertTriangle size={20} />
                  </div>
                </div>

                <h2
                  style={{
                    marginTop: "22px",
                    marginBottom: "12px",
                    color:
                      severityColor[result.severity] || "#827a70",
                    textTransform: "uppercase",
                    fontSize: "20px",
                  }}
                >
                  {result.severity || "Not classified"} Severity
                </h2>

                <div
                  style={{
                    fontSize: "14px",
                    lineHeight: 1.8,
                    color: "#62594f",
                  }}
                >
                  <FormattedText
                    content={
                      result.triage_summary ||
                      "No triage summary available."
                    }
                  />
                </div>

                {/* CLEAN LLM ASSESSMENT */}

                <div
                  style={{
                    marginTop: "20px",
                    padding: "18px",
                    borderRadius: "8px",
                    background: "#f5f2ec",
                    borderLeft: "3px solid #b18a4b",
                  }}
                >
                  <strong
                    style={{
                      fontSize: "12px",
                      letterSpacing: "0.7px",
                      textTransform: "uppercase",
                      color: "#827a70",
                    }}
                  >
                    LLM Assessment
                  </strong>

                  <div style={{ marginTop: "10px" }}>
                    <FormattedText
                      content={getAssessmentText(result.llm_assessment)}
                    />
                  </div>
                </div>
              </section>

              {/* EVIDENCE GATHERING */}

              <Section title="Evidence Gathering" icon={FileSearch}>
                {result.evidence_report ? (
                  <>
                    <p>
                      <strong>ML Prediction:</strong>{" "}
                      {result.evidence_report.ml_prediction || "Unavailable"}
                    </p>

                    <p style={{ marginTop: "10px" }}>
                      <strong>Anomaly Score:</strong>{" "}
                      {result.evidence_report.anomaly_score ?? "Unavailable"}
                    </p>

                    <p style={{ marginTop: "10px" }}>
                      <strong>Decision Threshold:</strong>{" "}
                      {result.evidence_report.decision_threshold ?? "Unavailable"}
                    </p>

                    <p style={{ marginTop: "20px", fontWeight: 700 }}>
                      Available Evidence
                    </p>

                    {result.evidence_report.available_evidence?.length ? (
                      <ul style={{ paddingLeft: "22px", lineHeight: 1.8 }}>
                        {result.evidence_report.available_evidence.map(
                          (item, index) => (
                            <li key={index} style={{ marginBottom: "8px" }}>
                              {item}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p>No available evidence was reported.</p>
                    )}

                    <p
                      style={{
                        marginTop: "20px",
                        fontWeight: 700,
                      }}
                    >
                      Missing Evidence
                    </p>

                    {result.evidence_report.missing_evidence?.length ? (
                      <ul style={{ paddingLeft: "22px", lineHeight: 1.8 }}>
                        {result.evidence_report.missing_evidence.map(
                          (item, index) => (
                            <li key={index} style={{ marginBottom: "8px" }}>
                              {item}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p>No missing evidence was reported.</p>
                    )}
                  </>
                ) : (
                  <p>No evidence report available.</p>
                )}
              </Section>

              {/* THREAT ANALYSIS */}

              <Section title="Threat Analysis" icon={BrainCircuit}>
                <FormattedText
                  content={
                    result.threat_analysis ||
                    "No threat analysis available."
                  }
                />

                <p
                  style={{
                    marginTop: "20px",
                    fontSize: "12px",
                    color: "#827a70",
                    borderTop: "1px solid #eee8df",
                    paddingTop: "14px",
                  }}
                >
                  Analysis status:{" "}
                  {actionLabel(result.threat_analysis_status)}
                </p>
              </Section>

              {/* RESPONSE RECOMMENDATION */}

              <Section title="Response Recommendation" icon={ShieldCheck}>
                <h3
                  style={{
                    color: "#a66e55",
                    fontSize: "17px",
                    marginBottom: "12px",
                  }}
                >
                  {actionLabel(result.recommended_action)}
                </h3>

                <div style={{ lineHeight: 1.8 }}>
                  <FormattedText
                    content={
                      result.response_reasoning ||
                      "No response reasoning available."
                    }
                  />
                </div>

                <div
                  style={{
                    marginTop: "18px",
                    padding: "16px",
                    borderRadius: "8px",
                    background: "#f5f2ec",
                  }}
                >
                  <p>
                    <strong>Action Status:</strong>{" "}
                    {actionLabel(result.action_status)}
                  </p>

                  <p style={{ marginTop: "10px" }}>
                    <strong>Human Approval:</strong>{" "}
                    {result.approval_granted ? "Granted" : "Not granted"}
                  </p>
                </div>

                <div className="risk-note" style={{ marginTop: "18px" }}>
                  <AlertTriangle size={16} />

                  <span>
                    Recommendations are not executed network actions.
                    Any disruptive response must remain simulated and
                    subject to explicit human approval.
                  </span>
                </div>
              </Section>

              {/* AUDIT LOG */}

              <Section title="Investigation Audit Log" icon={ClipboardList}>
                {result.audit_log?.length ? (
                  <ul
                    style={{
                      paddingLeft: "22px",
                      lineHeight: 1.8,
                    }}
                  >
                    {result.audit_log.map((entry, index) => (
                      <li
                        key={index}
                        style={{
                          marginBottom: "12px",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {entry}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No audit entries available.</p>
                )}
              </Section>

              {/* RUN AGAIN */}

              <button
                className="back-button"
                style={{ marginTop: "22px" }}
                onClick={handleInvestigation}
                disabled={loading}
              >
                {loading ? "Running..." : "Run Investigation Again"}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Investigation;
