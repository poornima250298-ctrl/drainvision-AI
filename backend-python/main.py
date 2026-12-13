import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from services.image_analysis_service import analyze_drain_image
from services.risk_prediction_service import predict_waterlogging_risk

app = FastAPI(title="DrainVision AI ML Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class DetectionRequest(BaseModel):
    fileName: str
    fileSize: int = 0
    width: int = 640
    height: int = 480
    location: str = "Unspecified"


class PredictionRequest(BaseModel):
    ward: str = "Ward 178 - Velachery"
    rainfallMm: float = 45.0
    historicalFrequency: int = 3
    drainageCondition: str = "Fair"
    blockageSeverity: str = "Moderate"
    waterLevelCm: float = 12.0
    daysSinceMaintenance: int = 45


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "yolo_loaded": bool(os.getenv("YOLO_MODEL_PATH") and os.path.exists(os.getenv("YOLO_MODEL_PATH", ""))),
        "risk_model_loaded": bool(os.getenv("RISK_MODEL_PATH") and os.path.exists(os.getenv("RISK_MODEL_PATH", ""))),
    }


@app.post("/api/detect")
def detect(req: DetectionRequest):
    return analyze_drain_image(req.model_dump())


@app.post("/api/predict")
def predict(req: PredictionRequest):
    return predict_waterlogging_risk(req.model_dump())
