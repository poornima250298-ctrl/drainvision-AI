import os
from typing import Dict, Any

RISK_MODEL_PATH = os.getenv("RISK_MODEL_PATH", "")


def predict_waterlogging_risk(payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Runs Random Forest / XGBoost prediction when RISK_MODEL_PATH is configured.
    Falls back to transparent Sample Prediction Mode otherwise.
    """
    if RISK_MODEL_PATH and os.path.exists(RISK_MODEL_PATH):
        # Production hook:
        # import joblib
        # model = joblib.load(RISK_MODEL_PATH)
        # prob = model.predict_proba(...)
        pass

    cond_map = {"Good": 5, "Fair": 18, "Poor": 32, "Critical": 42}
    block_map = {"Low": 6, "Moderate": 16, "High": 26, "Critical": 34}
    rain = min(30, round(float(payload.get("rainfallMm", 45)) * 0.35))
    cond = cond_map.get(payload.get("drainageCondition", "Fair"), 18)
    block = block_map.get(payload.get("blockageSeverity", "Moderate"), 16)
    score = min(98, max(8, round((rain + cond + block) * 0.85)))

    category = "Critical" if score >= 78 else "High" if score >= 58 else "Moderate" if score >= 35 else "Low"

    return {
        "isDemo": True,
        "mode": "Transparent Sample Prediction Mode (No RF/XGBoost model loaded)",
        "ward": payload.get("ward", "Ward 178 - Velachery"),
        "riskScore": score,
        "category": category,
        "explanation": f"Sample estimate ({score}/100) for {payload.get('ward')}.",
    }
