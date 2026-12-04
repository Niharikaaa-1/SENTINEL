
import { useState } from 'react'
import {
  ShieldAlert,
  Activity,
  Search,
  Clock3,
  AlertTriangle,
  LoaderCircle,
  Network,
} from 'lucide-react'

import { analyzeTraffic } from '../services/api'

function ThreatDetection({ onInvestigationRequested }) {
  const [formData, setFormData] = useState({
    method: 'GET',
    url: '/products?id=123',
    userAgent: 'Mozilla/5.0',
    host: 'example.com',
    content: '',
    sourceIp: '192.168.1.10',
    destinationPort: '80',
  })

  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleAnalyze = async (event) => {
    event.preventDefault()

    setLoading(true)
    setError('')
    setResult(null)

    const trafficData = {
      request_fields: {
        Method: formData.method,
        'User-Agent': formData.userAgent,
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-encoding': 'gzip, deflate',
        'Accept-charset': 'UTF-8',
        language: 'en-US',
        host: formData.host,
        cookie: '',
        'content-type': 'text/html',
        connection: 'keep-alive',
        lenght: '',
        content: formData.content,
        URL: formData.url,
      },
      source_ip: formData.sourceIp || null,
      destination_port: formData.destinationPort
        ? Number(formData.destinationPort)
        : null,
    }

    try {
      const response = await analyzeTraffic(trafficData)

      const record = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        url: formData.url,
        sourceIp: formData.sourceIp || 'Not supplied',
        ...response,
      }

      setResult(record)
      setHistory((previous) => [record, ...previous])
    } catch (err) {
      console.error('Threat detection error:', err)

      setError(
        err.response?.data?.detail ||
          err.message ||
          'Unable to analyze traffic. Check your backend connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid #dedbd2',
    borderRadius: '7px',
    background: '#fff',
    color: '#403a34',
    fontSize: '14px',
    boxSizing: 'border-box',
  }

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#71695f',
    letterSpacing: '0.04em',
  }

  const resultColor =
    result?.prediction === 'anomalous' ? '#a66e55' : '#71816a'

  return (
    <div className="dashboard">

      {/* Page heading */}
      <section className="welcome-section">
        <div>
          <p className="eyebrow">SECURITY OPERATIONS CENTER</p>
          <h1>Threat Detection</h1>
          <p className="welcome-description">
            Analyze HTTP traffic using the SENTINEL machine learning
            detection engine.
          </p>
        </div>

        <div className="date-label">
          <Activity size={15} />
          Live ML Analysis
        </div>
      </section>

      {/* Main detection area */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: '22px',
          alignItems: 'start',
        }}
      >

        {/* Traffic input form */}
        <section className="panel" style={{ padding: '24px' }}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">INPUT</p>
              <h2>HTTP Traffic Details</h2>
            </div>

            <div className="metric-icon">
              <Network size={20} />
            </div>
          </div>

          <form onSubmit={handleAnalyze}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginTop: '24px',
              }}
            >
              <div>
                <label style={labelStyle}>HTTP METHOD</label>
                <select
                  value={formData.method}
                  onChange={(e) =>
                    updateField('method', e.target.value)
                  }
                  style={inputStyle}
                >
                  {['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD'].map(
                    (method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label style={labelStyle}>DESTINATION PORT</label>
                <input
                  type="number"
                  min="1"
                  max="65535"
                  value={formData.destinationPort}
                  onChange={(e) =>
                    updateField('destinationPort', e.target.value)
                  }
                  style={inputStyle}
                  placeholder="80"
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>REQUEST URL</label>
                <input
                  value={formData.url}
                  onChange={(e) =>
                    updateField('url', e.target.value)
                  }
                  style={inputStyle}
                  placeholder="/index.html"
                  required
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>HOST</label>
                <input
                  value={formData.host}
                  onChange={(e) =>
                    updateField('host', e.target.value)
                  }
                  style={inputStyle}
                  placeholder="example.com"
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>USER AGENT</label>
                <input
                  value={formData.userAgent}
                  onChange={(e) =>
                    updateField('userAgent', e.target.value)
                  }
                  style={inputStyle}
                  placeholder="Mozilla/5.0"
                />
              </div>

              <div>
                <label style={labelStyle}>SOURCE IP</label>
                <input
                  value={formData.sourceIp}
                  onChange={(e) =>
                    updateField('sourceIp', e.target.value)
                  }
                  style={inputStyle}
                  placeholder="192.168.1.10"
                />
              </div>

              <div>
                <label style={labelStyle}>CONTENT</label>
                <input
                  value={formData.content}
                  onChange={(e) =>
                    updateField('content', e.target.value)
                  }
                  style={inputStyle}
                  placeholder="Optional request body"
                />
              </div>
            </div>

            <button
              type="submit"
              className="back-button"
              disabled={loading}
              style={{
                width: '100%',
                marginTop: '24px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '9px',
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'wait' : 'pointer',
              }}
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} />
                  Analyzing Traffic...
                </>
              ) : (
                <>
                  <Search size={17} />
                  Analyze HTTP Traffic
                </>
              )}
            </button>
          </form>

          {error && (
            <div
              role="alert"
              style={{
                marginTop: '18px',
                padding: '14px',
                background: '#fce8e6',
                color: '#a33a32',
                borderRadius: '8px',
                fontSize: '13px',
              }}
            >
              <strong>Analysis Failed</strong>
              <p>{error}</p>
            </div>
          )}
        </section>

        {/* Prediction result */}
        <section className="panel" style={{ padding: '24px' }}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MACHINE LEARNING ENGINE</p>
              <h2>Detection Result</h2>
            </div>

            <div className="metric-icon">
              <ShieldAlert size={20} />
            </div>
          </div>

          {!result ? (
            <div
              style={{
                textAlign: 'center',
                padding: '65px 15px',
                color: '#928a7d',
              }}
            >
              <ShieldAlert size={38} strokeWidth={1.3} />

              <h3 style={{ color: '#403a34', marginTop: '18px' }}>
                Awaiting Traffic Analysis
              </h3>

              <p style={{ fontSize: '13px', lineHeight: 1.7 }}>
                Submit HTTP traffic to receive a prediction from the
                Logistic Regression model.
              </p>
            </div>
          ) : (
            <div style={{ marginTop: '25px' }}>
              <div
                style={{
                  padding: '18px',
                  borderRadius: '9px',
                  background:
                    result.prediction === 'anomalous'
                      ? '#f8eee9'
                      : '#eff3eb',
                  marginBottom: '20px',
                }}
              >
                <p className="eyebrow">CLASSIFICATION</p>

                <h2
                  style={{
                    color: resultColor,
                    fontSize: '25px',
                    textTransform: 'uppercase',
                    margin: '10px 0',
                  }}
                >
                  {result.prediction}
                </h2>

                <p style={{ fontSize: '13px', color: '#777' }}>
                  {result.status_note}
                </p>
              </div>

              {/* Anomaly score */}
              <div style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <strong style={{ fontSize: '13px' }}>
                    Anomaly Score
                  </strong>

                  <strong style={{ color: resultColor }}>
                    {(result.anomaly_score * 100).toFixed(2)}%
                  </strong>
                </div>

                <div
                  style={{
                    height: '9px',
                    background: '#eeeae3',
                    borderRadius: '10px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${result.anomaly_score * 100}%`,
                      height: '100%',
                      background: resultColor,
                      borderRadius: '10px',
                    }}
                  />
                </div>
              </div>

              {/* Model information */}
              
{/* Model information */}
<div>
  {[
    [
      'Decision Threshold',
      result.decision_threshold.toFixed(4),
    ],
    ['Model', result.model_name],
    ['Version', result.model_version],
    ['Source IP', result.source_ip || 'Not available'],
    [
      'Destination Port',
      result.destination_port ?? 'Not available',
    ],
    [
      'Investigation Clues',
      result.investigation_clues.length > 0
        ? result.investigation_clues.join(', ')
        : 'None detected',
    ],
  ].map(([label, value]) => (
    <div
      key={label}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '12px 0',
        borderBottom: '1px solid #eeeae3',
        fontSize: '13px',
      }}
    >
      <span style={{ color: '#827a70' }}>
        {label}
      </span>

      <strong
        style={{
          textAlign: 'right',
          overflowWrap: 'anywhere',
        }}
      >
        {value}
      </strong>
    </div>
  ))}
</div>

<button
  type="button"
  className="back-button"
  style={{ width: "100%", marginTop: "22px" }}
  onClick={() => onInvestigationRequested?.(result)}
>
  <Search size={17} />
  Send to Investigation
</button>

            </div>
          )}
        </section>
      </div>

      {/* Detection history */}
      <section
        className="panel incidents-panel"
        style={{ marginTop: '24px' }}
      >
        <div className="panel-heading">
          <div>
            <p className="eyebrow">SESSION RECORDS</p>
            <h2>Detection History</h2>
          </div>

          <span className="panel-tag">
            {history.length} ANALYSES
          </span>
        </div>

        {history.length === 0 ? (
          <div className="empty-incidents">
            <Clock3 size={25} />
            <h3>No detection records yet</h3>
            <p>
              Your analyzed HTTP requests will appear here.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '20px' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr style={{ color: '#81796f' }}>
                  <th style={{ padding: '13px' }}>Time</th>
                  <th style={{ padding: '13px' }}>Source IP</th>
                  <th style={{ padding: '13px' }}>Request URL</th>
                  <th style={{ padding: '13px' }}>Prediction</th>
                  <th style={{ padding: '13px' }}>Score</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr
                    key={item.id}
                    style={{ borderTop: '1px solid #eeeae3' }}
                  >
                    <td style={{ padding: '13px' }}>
                      {item.timestamp}
                    </td>

                    <td style={{ padding: '13px' }}>
                      {item.sourceIp}
                    </td>

                    <td style={{ padding: '13px' }}>
                      {item.url}
                    </td>

                    <td
                      style={{
                        padding: '13px',
                        fontWeight: 600,
                        color:
                          item.prediction === 'anomalous'
                            ? '#a66e55'
                            : '#71816a',
                      }}
                    >
                      {item.prediction.toUpperCase()}
                    </td>

                    <td style={{ padding: '13px' }}>
                      {(item.anomaly_score * 100).toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Safety note */}
      <div
        className="risk-note"
        style={{
          marginTop: '18px',
          padding: '14px',
        }}
      >
        <AlertTriangle size={16} />

        <span>
          ML predictions indicate potential anomalies. They do not
          independently verify malicious activity. No network actions
          are performed by this detection page.
        </span>
      </div>

    </div>
  )
}

export default ThreatDetection
