
from typing import Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.ml_service import analyze_http_request

from services.investigation_service import (
    investigate_incident,
    decide_response,
    get_response_center_data,
    record_dashboard_analysis,
    get_dashboard_stats,
)


# =====================================================
# SENTINEL APPLICATION
# =====================================================

app = FastAPI(
    title="SENTINEL API",
    description="Agentic AI Threat Detection and Response System",
    version="1.0.0",
    telemetry={
        "logs": False
    }
)


# =====================================================
# CORS CONFIGURATION
# =====================================================

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://sentinel-frontend-one-opal.vercel.app",
]



# =====================================================
# REQUEST MODELS
# =====================================================

class TrafficRequest(BaseModel):
    request_fields: dict
    source_ip: Optional[str] = None
    destination_port: Optional[int] = None


class InvestigationRequest(BaseModel):
    incident: dict


class ResponseDecisionRequest(BaseModel):
    run_id: str
    decision: Literal["approve", "reject"]


# =====================================================
# HOME AND HEALTH
# =====================================================

@app.get("/")
def home():
    return {
        "message": "SENTINEL API is running!",
        "status": "online",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "SENTINEL Backend",
        "database": "SQLite",
    }


# =====================================================
# ML THREAT DETECTION
# =====================================================

@app.post("/analyze")
def analyze_traffic(request: TrafficRequest):

    try:

        result = analyze_http_request(
            request_fields=request.request_fields,
            source_ip=request.source_ip,
            destination_port=request.destination_port,
        )

        # Save successful predictions to SQLite.
        record_dashboard_analysis(result)

        return result

    except (ValueError, TypeError) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:

        print("ML Analysis API Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="SENTINEL ML analysis failed.",
        )


# =====================================================
# OVERVIEW DASHBOARD STATISTICS
# =====================================================

@app.get("/dashboard/stats")
@app.get("/dashboard-stats")
def dashboard_statistics():

    try:

        return get_dashboard_stats()

    except Exception as error:

        print("Dashboard Statistics API Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve dashboard statistics.",
        )


# =====================================================
# AI INCIDENT INVESTIGATION
# =====================================================

@app.post("/investigate")
def investigate_traffic(request: InvestigationRequest):

    try:

        result = investigate_incident(
            incident=request.incident
        )

        return result

    except (ValueError, TypeError) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:

        print("Investigation API Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="SENTINEL investigation failed.",
        )


# =====================================================
# RESPONSE CENTER
# =====================================================

@app.get("/response-center")
def response_center():

    try:

        return get_response_center_data()

    except Exception as error:

        print("Response Center API Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve Response Center data.",
        )


# =====================================================
# ANALYST APPROVAL / REJECTION
# =====================================================

@app.post("/response/decision")
def response_decision(request: ResponseDecisionRequest):

    try:

        return decide_response(
            run_id=request.run_id,
            decision=request.decision,
        )

    except KeyError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error),
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:

        print("Response Decision API Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to process the analyst decision.",
        )

# =====================================================
# GLOBAL CORS CONFIGURATION
# =====================================================

app = CORSMiddleware(
    app=app,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)