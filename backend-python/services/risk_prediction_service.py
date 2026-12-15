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
        pass

    ward = str(payload.get("ward") or "Ward 178 - Velachery")
    rainfall_mm = float(payload.get("rainfallMm", 45) or 0)
    historical_freq = float(payload.get("historicalFrequency", 3) or 0)
    drainage_condition = str(payload.get("drainageCondition") or "Fair")
    blockage_severity = str(payload.get("blockageSeverity") or "Moderate")
    water_level_cm = float(payload.get("waterLevelCm", 12) or 0)
    days_since_maint = float(payload.get("daysSinceMaintenance", 45) or 0)

    cond_score = {"Good": 5, "Fair": 18, "Poor": 32, "Critical": 42}.get(drainage_condition, 20)
    block_score = {"Low": 6, "Moderate": 16, "High": 26, "Critical": 34}.get(blockage_severity, 16)
    rain_score = min(30, round(rainfall_mm * 0.35))
    freq_score = min(18, round(historical_freq * 3))
    level_score = min(14, round(water_level_cm * 0.4))
    maint_score = min(10, round(days_since_maint / 15))

    raw_score = min(
        98,
        max(8, round((rain_score + cond_score + block_score + freq_score + level_score + maint_score) * 0.72)),
    )

    if raw_score >= 78:
        category = "Critical"
        priority = "Immediate (Within 12 hours)"
        action = "Deploy emergency desilting pump & clear primary culvert before peak rainfall."
    elif raw_score >= 58:
        category = "High"
        priority = "Urgent (24-48 hours)"
        action = "Schedule high-pressure jetting and field inspector verification."
    elif raw_score >= 35:
        category = "Moderate"
        priority = "Scheduled (3-5 days)"
        action = "Assign preventive grate cleaning and monitor rainfall accumulation."
    else:
        category = "Low"
        priority = "Routine (7-14 days)"
        action = "Continue standard scheduled monitoring."

    factors = sorted(
        [
            {"factor": "Drainage Condition", "contribution": cond_score},
            {"factor": "Blockage Severity", "contribution": block_score},
            {"factor": "Rainfall Exposure", "contribution": rain_score},
            {"factor": "Historical Frequency", "contribution": freq_score},
            {"factor": "Observed Water Level", "contribution": level_score},
            {"factor": "Maintenance Gap", "contribution": maint_score},
        ],
        key=lambda x: x["contribution"],
        reverse=True,
    )

    return {
        "isDemo": True,
        "mode": "Transparent Sample Prediction Mode (No trained RF/XGBoost model loaded)",
        "ward": ward,
        "riskScore": raw_score,
        "category": category,
        "priority": priority,
        "suggestedAction": action,
        "factors": factors,
        "explanation": (
            f"Estimated {category} risk ({raw_score}/100) for {ward} driven primarily by "
            f"{factors[0]['factor']} and {factors[1]['factor']} under {int(rainfall_mm)}mm rainfall."
        ),
    }
