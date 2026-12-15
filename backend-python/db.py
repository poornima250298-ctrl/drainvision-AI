import json
import os
from datetime import datetime, timezone
from threading import Lock
from seed_data import create_seed_data

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
DB_PATH = os.path.join(DATA_DIR, "db.json")
_lock = Lock()


def load_db():
    with _lock:
        os.makedirs(DATA_DIR, exist_ok=True)
        if not os.path.exists(DB_PATH):
            seed = create_seed_data()
            with open(DB_PATH, "w", encoding="utf-8") as f:
                json.dump(seed, f, indent=2)
            return seed
        try:
            with open(DB_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            seed = create_seed_data()
            with open(DB_PATH, "w", encoding="utf-8") as f:
                json.dump(seed, f, indent=2)
            return seed


def save_db(db):
    with _lock:
        os.makedirs(DATA_DIR, exist_ok=True)
        with open(DB_PATH, "w", encoding="utf-8") as f:
            json.dump(db, f, indent=2)


def add_audit(db, user: str, role: str, action: str, record_id: str, details: str):
    entry = {
        "id": f"AUD-{len(db['auditLogs']) + 1:03d}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "user": user or "System User",
        "role": role or "Municipal Admin",
        "action": action,
        "recordId": record_id,
        "details": details,
    }
    db["auditLogs"].insert(0, entry)
    return entry


def add_notification(db, n_type: str, title: str, message: str):
    entry = {
        "id": f"NTF-{len(db['notifications']) + 1:03d}",
        "type": n_type,
        "title": title,
        "message": message,
        "read": False,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    db["notifications"].insert(0, entry)
    return entry


def generate_recommendations(db):
    recs = []
    ward_counts = {}
    for c in db["complaints"]:
        ward_counts[c["ward"]] = ward_counts.get(c["ward"], 0) + 1

    for loc in db["locations"]:
        if loc["blockageSeverity"] == "Critical" or (
            loc["blockageSeverity"] == "High" and loc["waterloggingRisk"] == "Critical"
        ):
            recs.append(
                {
                    "id": f"REC-LOC-{loc['id']}",
                    "reason": "Severe visible obstruction combined with high rainfall exposure",
                    "supportingData": f"{loc['name']} ({loc['ward']}) — Health Score: {loc['healthScore']}/100, Blockage: {loc['blockageSeverity']}, Risk: {loc['waterloggingRisk']}",
                    "priority": "Critical",
                    "suggestedAction": "Dispatch emergency jetting & desilting crew within 24 hours",
                    "targetId": loc["id"],
                    "targetType": "location",
                    "status": "Pending",
                }
            )

    for ward, count in ward_counts.items():
        if count >= 2:
            recs.append(
                {
                    "id": f"REC-WARD-{ward.replace(' ', '-')}",
                    "reason": "Repeated complaint frequency detected in ward",
                    "supportingData": f"{count} active/recent citizen complaints logged in {ward}",
                    "priority": "High",
                    "suggestedAction": "Schedule preventive ward-wide culvert & grate inspection",
                    "targetId": ward,
                    "targetType": "ward",
                    "status": "Pending",
                }
            )

    for wo in db["workOrders"]:
        if wo["status"] == "Verification Pending":
            recs.append(
                {
                    "id": f"REC-WO-{wo['id']}",
                    "reason": "Completed maintenance requires after-image & inspector verification",
                    "supportingData": f"{wo['id']}: {wo['title']} ({wo['ward']}) updated by {wo['assignedTechnician']}",
                    "priority": "Moderate",
                    "suggestedAction": "Review completion notes and after-image to close work order",
                    "targetId": wo["id"],
                    "targetType": "workOrder",
                    "status": "Pending",
                }
            )

    return recs
