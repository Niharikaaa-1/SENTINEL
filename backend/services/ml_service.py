
import re
import joblib
import pandas as pd

from pathlib import Path
from scipy.sparse import hstack


# ==========================================
# LOAD SAVED MODEL
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR
    / "models"
    / "best_network_traffic_model.pkl"
)

artifact = joblib.load(MODEL_PATH)

model = artifact["model"]
vectorizer = artifact["vectorizer"]
scaler = artifact["scaler"]

print("SENTINEL ML model loaded successfully.")


# ==========================================
# NORMALIZE INPUT
# ==========================================

def normalize_field(value):

    if value is None or pd.isna(value):
        return ""

    return str(value)


def normalize_port(value):

    if value is None or str(value).strip() == "":
        return None

    try:
        port = int(value)

        if 1 <= port <= 65535:
            return port

        return None

    except (ValueError, TypeError):
        return None


# ==========================================
# INVESTIGATION CLUES
# ==========================================

def find_investigation_clues(request_fields):

    searchable_text = " ".join(
        normalize_field(value)
        for value in request_fields.values()
    )

    clues = []

    for name, pattern in artifact[
        "investigation_patterns"
    ].items():

        if re.search(pattern, searchable_text):
            clues.append(name)

    return clues


# ==========================================
# ANALYZE HTTP REQUEST
# ==========================================

def analyze_http_request(
    request_fields,
    source_ip=None,
    destination_port=None
):

    if not isinstance(request_fields, dict):
        raise TypeError(
            "request_fields must be a dictionary."
        )

    # Normalize supplied fields.
    normalized = {
        str(key): normalize_field(value)
        for key, value in request_fields.items()
    }

    # Match fields case-insensitively.
    supplied_lookup = {
        key.lower(): value
        for key, value in normalized.items()
    }

    # Align with original training schema.
    aligned_fields = {
        col: supplied_lookup.get(col.lower(), "")
        for col in artifact["base_fields"]
    }

    # Reconstruct request text in original field order.
    request_text = " ".join(
        aligned_fields[col]
        for col in artifact["base_fields"]
    )

    # Reconstruct numerical features.
    numeric_values = {
        "request_length": len(request_text),

        "url_length": len(
            aligned_fields[artifact["url_column"]]
        ),

        "content_length": (
            len(aligned_fields[artifact["content_column"]])
            if artifact["content_column"] is not None
            else 0
        ),

        "special_chars": len(
            re.findall(
                r"[^a-zA-Z0-9\s]",
                request_text
            )
        )
    }

    numeric_frame = pd.DataFrame(
        [numeric_values],
        columns=artifact["numeric_columns"]
    )

    # Apply saved preprocessing.
    text_vector = vectorizer.transform(
        [request_text]
    )

    numeric_scaled = scaler.transform(
        numeric_frame
    )

    features = hstack([
        text_vector,
        numeric_scaled
    ]).tocsr()

    # Predict anomaly probability.
    anomaly_score = float(
        model.predict_proba(features)[0, 1]
    )

    threshold = float(
        artifact["decision_threshold"]
    )

    prediction = (
        "anomalous"
        if anomaly_score >= threshold
        else "normal"
    )

    # Generate investigation clues.
    clues = find_investigation_clues(
        aligned_fields
    )

    # Preserve only supplied metadata.
    cleaned_source_ip = (
        str(source_ip).strip()
        if source_ip is not None
        and str(source_ip).strip()
        else None
    )

    cleaned_destination_port = normalize_port(
        destination_port
    )

    return {
        "prediction": prediction,
        "anomaly_score": anomaly_score,
        "decision_threshold": threshold,
        "model_name": artifact["model_name"],
        "model_version": artifact["model_version"],
        "investigation_clues": clues,
        "verified_attack_type": None,
        "source_ip": cleaned_source_ip,
        "destination_port": cleaned_destination_port,
        "metadata_status": {
            "source_ip_available": (
                cleaned_source_ip is not None
            ),
            "destination_port_available": (
                cleaned_destination_port is not None
            )
        },
        "status_note": (
            "ML prediction only; not proof of malicious activity."
        )
    }
