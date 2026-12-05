# SENTINEL 🛡️
### Agentic AI-Powered Threat Detection and Response System

SENTINEL is an intelligent network threat detection and investigation system that combines Machine Learning, Large Language Models (LLMs), and agentic AI workflows to identify suspicious HTTP traffic, investigate potential security incidents, and recommend appropriate response actions.

The system integrates an ML-based anomaly detector with a LangGraph-powered investigation workflow and a human-in-the-loop response mechanism, providing analysts with a centralized dashboard for monitoring and incident management.

---

## 📌 Project Overview

Traditional intrusion detection systems often focus on identifying suspicious activity without providing sufficient context for investigation or response.

SENTINEL aims to bridge this gap by combining:

- **Machine Learning:** Detects anomalous HTTP requests using a trained Logistic Regression classifier.
- **AI Investigation:** Uses an LLM-powered LangGraph workflow to analyze detected incidents and organize investigation findings.
- **Threat Analysis:** Examines available request information and identifies potential attack indicators.
- **Response Recommendation:** Suggests appropriate response actions based on investigation results.
- **Human-in-the-Loop:** Requires analyst approval before executing simulated response actions.
- **Centralized Dashboard:** Provides an interface for threat detection, investigation, response management, and audit monitoring.

## ✨ Key Features

### 1. ML-Based Threat Detection
- Analyzes incoming HTTP request information.
- Uses TF-IDF text vectorization and numerical feature scaling.
- Applies a trained Logistic Regression model.
- Calculates anomaly probabilities.
- Uses a configurable decision threshold to classify traffic.

### 2. Agentic AI Investigation
- Integrates LangGraph to orchestrate the investigation workflow.
- Uses an LLM for incident triage and analysis.
- Organizes available evidence and investigation findings.
- Identifies potential attack indicators.
- Generates structured investigation results.

### 3. Response Center
- Generates response recommendations.
- Supports simulated IP quarantine and port-blocking actions.
- Provides analyst approval and rejection controls.
- Tracks response decisions and execution history.

### 4. Security Monitoring Dashboard
- Threat detection interface.
- AI investigation interface.
- Response management center.
- Audit logs.
- Dashboard statistics and incident monitoring.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[HTTP Request Input] --> B[ML Threat Detection]
    B --> C{Anomaly Classification}
    C -->|Normal| D[Dashboard]
    C -->|Anomalous| E[LangGraph Investigation]
    E --> F[Incident Triage]
    F --> G[Evidence Organization]
    G --> H[Threat Analysis]
    H --> I[Response Recommendation]
    I --> J[Human Approval]
    J -->|Approved| K[Simulated SOAR Action]
    J -->|Rejected| L[Record Rejection]
    K --> M[Audit Logs]
    L --> M
    D --> N[Monitoring Dashboard]
    M --> N
```

## 🧰 Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy, SciPy |
| Text Processing | TF-IDF Vectorizer |
| Classification | Logistic Regression |
| AI Integration | Groq API, LangChain |
| Agentic Workflow | LangGraph |
| Database | SQLite |
| HTTP Communication | Axios |
| Version Control | Git, GitHub |

## 🧠 Machine Learning Model

SENTINEL uses a Logistic Regression classifier trained for HTTP traffic anomaly detection.

**Model details:**
- Dataset: CSIC 2010 HTTP Dataset
- Classification: Normal and anomalous HTTP requests
- Feature extraction: TF-IDF vectorization
- Text features: Unigrams and bigrams
- Numerical preprocessing: StandardScaler
- Classification algorithm: Logistic Regression
- Model decision threshold: Approximately `0.5928`
- Saved model artifact: `backend/models/best_network_traffic_model.pkl`

The saved model artifact contains the classifier, vectorizer, scaler, feature configuration, and related metadata required for inference.

**Important:** An anomaly prediction indicates potentially suspicious traffic. It does not independently prove malicious activity or confirm an attack.

## 🤖 Agentic AI Investigation Workflow

The investigation component uses LangGraph to coordinate the AI-assisted incident investigation process.

The workflow includes:

1. **Incident Triage:** Processes the incident and its ML detection results.
2. **Evidence Gathering:** Organizes the available request information and detection evidence.
3. **Threat Analysis:** Evaluates the supplied information for potential attack indicators.
4. **Response Recommendation:** Generates suitable response recommendations for analyst review.

The LLM is integrated through the Groq API.

Investigation results depend on the information supplied to the workflow. The system does not assume that unavailable network logs or external evidence have been retrieved.

## 🛡️ Human-in-the-Loop Response Mechanism

SENTINEL incorporates a human approval mechanism before response actions are simulated.

Supported response scenarios include:

- Simulated IP quarantine.
- Simulated port blocking.

An analyst can approve or reject a proposed response through the Response Center.

**Safety note:** Response actions are simulated for demonstration purposes. SENTINEL does not directly modify firewall rules, block real network traffic, or quarantine actual systems.

## 📁 Project Structure

```text
SENTINEL/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   │
│   ├── models/
│   │   └── best_network_traffic_model.pkl
│   │
│   ├── services/
│   │   ├── ml_service.py
│   │   └── investigation_service.py
│   │
│   └── data/
│       └── sentinel.db
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ThreatDetection.jsx
│   │   │   ├── Investigation.jsx
│   │   │   ├── ResponseCenter.jsx
│   │   │   └── AuditLogs.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Python 3.13
- Node.js and npm
- Git
- A Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/Niharikaaa-1/SENTINEL.git
cd SENTINEL
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure the Groq API Key

Create a file named `key.env` inside the `backend` directory.

Add:

```env
GROQ_API_KEY=your_groq_api_key
```

Replace the placeholder with your own Groq API key.

**Never commit your API key or share it publicly.**

### 4. Start the Backend

From the `backend` directory, run:

```bash
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome endpoint |
| GET | `/health` | Backend health check |
| POST | `/analyze` | Analyze HTTP traffic |
| POST | `/investigate` | Initiate AI incident investigation |
| GET | `/response-center` | Retrieve response center data |
| POST | `/response/decision` | Submit analyst approval or rejection |
| GET | `/dashboard/stats` | Retrieve dashboard statistics |

Interactive API testing is available through FastAPI Swagger documentation at `/docs`.

## 🔐 Security Considerations

- API credentials are stored in environment variables.
- Sensitive environment files are excluded through `.gitignore`.
- ML predictions are treated as detection signals, not verified attack evidence.
- Response actions require human approval.
- SOAR actions are simulated and do not modify real infrastructure.

## 🚧 Future Enhancements

Potential improvements include:

- Integration with real-time network traffic monitoring.
- Additional ML models and comparative evaluation.
- More advanced attack classification.
- Integration with external threat intelligence sources.
- Persistent, scalable database infrastructure.
- Expanded SOAR playbooks.
- Enhanced investigation explainability.
- Deployment and production monitoring.

## 🎓 Project Information

**Project Name:** SENTINEL: Agentic AI-Powered Threat Detection and Response System

**Project Type:** Minor Degree Project

**Department:** Computer Science and Engineering (AI & ML)

**Institution:** Model Institute of Engineering and Technology (Autonomous), Jammu

**Semester:** 5th Semester

**Team Members:**
- Niharika Gupta
- Aradhita Samyal

---

## 📜 Disclaimer

SENTINEL is an academic and research-oriented project developed to demonstrate the integration of machine learning, agentic AI, and automated security response concepts.

It is intended for educational and experimental purposes. Detection results should be validated by security professionals before being used for real-world security decisions.

---

**Built with Python, React, Machine Learning, and Agentic AI.** 🛡️
