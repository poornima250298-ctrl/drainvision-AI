import os
import random
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from db import add_audit, add_notification, generate_recommendations, load_db, save_db
from seed_data import create_seed_data
from services.image_analysis_service import analyze_drain_image
from services.risk_prediction_service import predict_waterlogging_risk

app = FastAPI(title="DrainVision AI API", version="1.0.0")

# CORS configuration for Vercel production, preview deployments, and local dev
default_origins = [
    "https://drainvision-ai.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
extra_origins = [
    o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()
]
allowed_origins = list(dict.fromkeys(default_origins + extra_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": exc.detail})


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"error": f"Internal server error: {str(exc)}"})


class ResetDemoRequest(BaseModel):
    user: Optional[str] = "Super Admin"
    role: Optional[str] = "Super Admin"


class SimilarityRequest(BaseModel):
    ward: str = ""
    category: str = ""
    location: str = ""


class DetectionRequest(BaseModel):
    fileName: str
    fileSize: int = 0
    width: int = 640
    height: int = 480
    location: str = "Unspecified Location"
    user: Optional[str] = "Field Inspector"
    role: Optional[str] = "Field Inspector"


class PredictionRequest(BaseModel):
    ward: str = "Ward 178 - Velachery"
    rainfallMm: float = 45.0
    historicalFrequency: int = 3
    drainageCondition: str = "Fair"
    blockageSeverity: str = "Moderate"
    waterLevelCm: float = 12.0
    daysSinceMaintenance: int = 45
    user: Optional[str] = "Municipal Admin"
    role: Optional[str] = "Municipal Admin"


@app.get("/")
@app.get("/health")
@app.get("/api/health")
def health():
    return {
        "ok": True,
        "service": "DrainVision AI FastAPI Backend",
        "mode": "demo-local-persistence",
        "yolo_loaded": bool(os.getenv("YOLO_MODEL_PATH") and os.path.exists(os.getenv("YOLO_MODEL_PATH", ""))),
        "risk_model_loaded": bool(os.getenv("RISK_MODEL_PATH") and os.path.exists(os.getenv("RISK_MODEL_PATH", ""))),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/bootstrap")
def bootstrap():
    db = load_db()
    return {**db, "recommendations": generate_recommendations(db)}


@app.post("/api/reset-demo")
def reset_demo(req: ResetDemoRequest):
    seed = create_seed_data()
    add_audit(
        seed,
        req.user or "Super Admin",
        req.role or "Super Admin",
        "Demo data reset",
        "SYSTEM",
        "Reset demonstration dataset to initial state.",
    )
    save_db(seed)
    return {**seed, "recommendations": generate_recommendations(seed)}


@app.post("/api/complaints/check-similarity")
def check_similarity(req: SimilarityRequest):
    db = load_db()
    loc_prefix = req.location.lower()[:8] if req.location else ""
    matches = [
        c
        for c in db["complaints"]
        if c["status"] not in ("Completed", "Rejected")
        and c["category"] == req.category
        and (c["ward"] == req.ward or (loc_prefix and loc_prefix in c["location"].lower()))
    ]
    return {"hasSimilar": len(matches) > 0, "matches": matches}


@app.post("/api/complaints", status_code=201)
def create_complaint(body: Dict[str, Any]):
    title = str(body.get("title") or "").strip()
    category = body.get("category")
    ward = body.get("ward")
    location = str(body.get("location") or "").strip()
    if not title or not category or not ward or not location:
        raise HTTPException(status_code=400, detail="Title, category, ward, and location are required.")

    db = load_db()
    cid = f"CMP-2026-{len(db['complaints']) + 1:03d}"
    severity = body.get("severity") or "Moderate"
    new_complaint = {
        "id": cid,
        "title": title,
        "category": category,
        "ward": ward,
        "location": location,
        "locationId": "",
        "lat": float(body.get("lat") or (13.04 + (random.random() - 0.5) * 0.08)),
        "lng": float(body.get("lng") or (80.23 + (random.random() - 0.5) * 0.05)),
        "severity": severity,
        "status": "New",
        "reporter": body.get("reporter") or "Citizen User",
        "description": body.get("description") or "",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "imageUrl": body.get("imageUrl") or "",
        "isDemo": True,
    }
    db["complaints"].insert(0, new_complaint)
    add_notification(
        db,
        "High-Priority Report" if severity in ("Critical", "High") else "New Complaint",
        f"New complaint {cid} in {ward}",
        f"{title} ({severity})",
    )
    add_audit(db, new_complaint["reporter"], "Citizen", "New complaint submitted", cid, f"{category} at {location}")
    save_db(db)
    return new_complaint


@app.patch("/api/complaints/{complaint_id}")
def update_complaint(complaint_id: str, body: Dict[str, Any]):
    db = load_db()
    for idx, c in enumerate(db["complaints"]):
        if c["id"] == complaint_id:
            updated = {**c, **body}
            db["complaints"][idx] = updated
            add_audit(
                db,
                body.get("updatedBy") or "Municipal Admin",
                body.get("role") or "Municipal Admin",
                "Complaint updated",
                complaint_id,
                f"Status: {updated.get('status')}",
            )
            save_db(db)
            return updated
    raise HTTPException(status_code=404, detail="Complaint not found")


@app.post("/api/detect", status_code=201)
def detect(req: DetectionRequest):
    if not req.fileName.strip():
        raise HTTPException(status_code=400, detail="Image filename is required.")

    db = load_db()
    analysis = analyze_drain_image(req.model_dump())
    record = {
        "id": f"DET-2026-{len(db['detections']) + 1:03d}",
        **analysis,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    db["detections"].insert(0, record)
    if record["severity"] in ("High", "Critical"):
        add_notification(
            db,
            "Detected Blockage",
            f"Demo AI: {record['category']} ({round(record['confidence'] * 100)}%)",
            f"Analyzed {req.fileName} at {record['location']}",
        )
    add_audit(
        db,
        req.user or "Field Inspector",
        req.role or "Field Inspector",
        "Image analysis performed",
        record["id"],
        f"{record['category']} ({round(record['confidence'] * 100)}%) - Demo Mode",
    )
    save_db(db)
    return record


@app.post("/api/predict")
def predict(req: PredictionRequest):
    result = predict_waterlogging_risk(req.model_dump())
    db = load_db()
    add_audit(
        db,
        req.user or "Municipal Admin",
        req.role or "Municipal Admin",
        "Risk prediction executed",
        result["ward"],
        f"Sample Prediction: {result['category']} ({result['riskScore']}/100)",
    )
    save_db(db)
    return result


@app.post("/api/work-orders", status_code=201)
def create_work_order(body: Dict[str, Any]):
    title = str(body.get("title") or "").strip()
    location = str(body.get("location") or "").strip()
    ward = str(body.get("ward") or "").strip()
    if not title or not location or not ward:
        raise HTTPException(status_code=400, detail="Title, location, and ward are required.")

    db = load_db()
    wo_id = f"WO-2026-{len(db['workOrders']) + 1:03d}"
    tech = body.get("assignedTechnician") or "Unassigned"
    now_iso = datetime.now(timezone.utc).isoformat()
    wo = {
        "id": wo_id,
        "title": title,
        "complaintId": body.get("complaintId") or "",
        "locationId": "",
        "location": location,
        "ward": ward,
        "priority": body.get("priority") or "Moderate",
        "status": "Assigned" if tech != "Unassigned" else "New",
        "assignedTechnician": tech,
        "deadline": body.get("deadline") or "2026-12-20",
        "inspectionNotes": body.get("inspectionNotes") or "",
        "completionNotes": "",
        "beforeImage": "",
        "afterImage": "",
        "createdAt": now_iso,
        "updatedAt": now_iso,
        "isDemo": True,
    }
    db["workOrders"].insert(0, wo)
    add_notification(db, "Maintenance Update", f"Work order {wo_id} created", f"{title} ({wo['priority']})")
    add_audit(
        db,
        body.get("user") or "Municipal Admin",
        body.get("role") or "Municipal Admin",
        "Work order created",
        wo_id,
        f"Assigned to {tech}",
    )
    save_db(db)
    return wo


@app.patch("/api/work-orders/{wo_id}")
def update_work_order(wo_id: str, body: Dict[str, Any]):
    db = load_db()
    for idx, prev in enumerate(db["workOrders"]):
        if prev["id"] == wo_id:
            updated = {**prev, **body, "updatedAt": datetime.now(timezone.utc).isoformat()}
            db["workOrders"][idx] = updated
            if body.get("status") and body["status"] != prev["status"]:
                n_type = (
                    "Pending Verification"
                    if updated["status"] == "Verification Pending"
                    else "Completed Work Order"
                    if updated["status"] == "Completed"
                    else "Maintenance Update"
                )
                add_notification(db, n_type, f"{wo_id} moved to {updated['status']}", updated["title"])
            add_audit(
                db,
                body.get("updatedBy") or "Municipal Admin",
                body.get("role") or "Municipal Admin",
                "Maintenance status updated",
                wo_id,
                f"Status: {updated['status']}, Technician: {updated['assignedTechnician']}",
            )
            save_db(db)
            return updated
    raise HTTPException(status_code=404, detail="Work order not found")


@app.post("/api/inspections", status_code=201)
def create_inspection(body: Dict[str, Any]):
    location = str(body.get("location") or "").strip()
    ward = str(body.get("ward") or "").strip()
    if not location or not ward:
        raise HTTPException(status_code=400, detail="Location and ward are required.")

    db = load_db()
    ins_id = f"INS-2026-{len(db['inspections']) + 1:03d}"
    ins = {
        "id": ins_id,
        "locationId": body.get("locationId") or "",
        "location": location,
        "ward": ward,
        "inspector": body.get("inspector") or "Senthil Kumar",
        "condition": body.get("condition") or "Fair",
        "severity": body.get("severity") or "Moderate",
        "checklist": body.get("checklist")
        or {"grateClear": True, "structuralIntact": True, "flowNormal": True, "odorOrStagnation": False},
        "remarks": body.get("remarks") or "",
        "gps": body.get("gps") or "13.0418, 80.2341",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "isDemo": True,
    }
    db["inspections"].insert(0, ins)
    add_notification(
        db,
        "Inspection Assignment",
        f"Inspection {ins_id} submitted",
        f"{location} rated {ins['condition']} ({ins['severity']})",
    )
    add_audit(db, ins["inspector"], "Field Inspector", "Inspection created", ins_id, f"{location}: {ins['condition']}")
    save_db(db)
    return ins


@app.post("/api/users", status_code=201)
def create_user(body: Dict[str, Any]):
    name = str(body.get("name") or "").strip()
    email = str(body.get("email") or "").strip()
    role = body.get("role")
    if not name or not email or not role:
        raise HTTPException(status_code=400, detail="Name, email, and role are required.")

    db = load_db()
    uid = f"USR-{len(db['users']) + 1:03d}"
    initials = "".join(part[0] for part in name.split() if part).upper()[:2] or "U"
    new_user = {
        "id": uid,
        "name": name,
        "email": email,
        "role": role,
        "ward": body.get("ward") or "All Wards",
        "status": "Active",
        "avatarInitials": initials,
    }
    db["users"].append(new_user)
    add_audit(db, body.get("actor") or "Super Admin", "Super Admin", "User account changes", uid, f"Added {name} as {role}")
    save_db(db)
    return new_user


@app.patch("/api/users/{user_id}")
def update_user(user_id: str, body: Dict[str, Any]):
    db = load_db()
    for idx, u in enumerate(db["users"]):
        if u["id"] == user_id:
            updated = {**u, **body}
            db["users"][idx] = updated
            add_audit(
                db,
                body.get("actor") or "Super Admin",
                "Super Admin",
                "User account changes",
                user_id,
                f"Updated role/status to {updated['role']} ({updated['status']})",
            )
            save_db(db)
            return updated
    raise HTTPException(status_code=404, detail="User not found")


@app.patch("/api/notifications/{notif_id}/read")
def mark_notification_read(notif_id: str, body: Dict[str, Any]):
    db = load_db()
    for n in db["notifications"]:
        if n["id"] == notif_id:
            n["read"] = bool(body.get("read", True))
            save_db(db)
            return n
    return {"ok": True}


@app.post("/api/notifications/mark-all-read")
def mark_all_notifications_read():
    db = load_db()
    for n in db["notifications"]:
        n["read"] = True
    save_db(db)
    return {"ok": True}


@app.post("/api/audit", status_code=201)
def log_audit(body: Dict[str, Any]):
    db = load_db()
    entry = add_audit(
        db,
        body.get("user") or "System User",
        body.get("role") or "Municipal Admin",
        body.get("action") or "System action",
        body.get("recordId") or "SYSTEM",
        body.get("details") or "",
    )
    save_db(db)
    return entry


@app.post("/api/import")
def import_records(body: Dict[str, Any]):
    target = body.get("target")
    records: List[Dict[str, Any]] = body.get("records") or []
    if not isinstance(records, list) or len(records) == 0:
        raise HTTPException(status_code=400, detail="No valid records provided.")

    db = load_db()
    if target == "locations":
        for i, r in enumerate(records):
            db["locations"].insert(
                0,
                {
                    "id": r.get("id") or f"DRN-IMP-{len(db['locations']) + i + 1}",
                    "name": r.get("name") or "Imported Drain Location",
                    "ward": r.get("ward") or "Ward 173 - Adyar",
                    "lat": float(r.get("lat") or 13.02),
                    "lng": float(r.get("lng") or 80.24),
                    "drainType": r.get("drainType") or "Covered Storm Drain",
                    "healthScore": int(r.get("healthScore") or 70),
                    "blockageSeverity": r.get("blockageSeverity") or "Low",
                    "waterloggingRisk": r.get("waterloggingRisk") or "Moderate",
                    "lastInspected": r.get("lastInspected") or "2026-12-12",
                    "status": r.get("status") or "Healthy",
                    "isDemo": True,
                },
            )
    elif target == "complaints":
        for i, r in enumerate(records):
            db["complaints"].insert(
                0,
                {
                    "id": r.get("id") or f"CMP-IMP-{len(db['complaints']) + i + 1}",
                    "title": r.get("title") or "Imported Drainage Issue",
                    "category": r.get("category") or "Solid Waste Accumulation",
                    "ward": r.get("ward") or "Ward 173 - Adyar",
                    "location": r.get("location") or "Imported Street",
                    "locationId": "",
                    "lat": float(r.get("lat") or 13.03),
                    "lng": float(r.get("lng") or 80.24),
                    "severity": r.get("severity") or "Moderate",
                    "status": r.get("status") or "New",
                    "reporter": r.get("reporter") or "Imported Record",
                    "description": r.get("description") or "",
                    "createdAt": datetime.now(timezone.utc).isoformat(),
                    "imageUrl": "",
                    "isDemo": True,
                },
            )
    else:
        raise HTTPException(status_code=400, detail="Target must be 'locations' or 'complaints'.")

    add_audit(
        db,
        body.get("user") or "Municipal Admin",
        body.get("role") or "Municipal Admin",
        "Data import",
        str(target),
        f"Imported {len(records)} records into {target}",
    )
    save_db(db)
    return {"imported": len(records)}
