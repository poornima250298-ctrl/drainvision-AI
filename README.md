# DrainVision AI
**Smart Drainage Intelligence, Blockage Detection & Waterlogging Prediction Platform**  
*Tagline: Detect. Predict. Prevent.*

---

## Project Overview
**DrainVision AI** is a full-stack smart-city urban drainage monitoring and predictive maintenance platform designed for municipalities, city administrators, field inspectors, maintenance technicians, and citizens. It combines computer vision blockage detection, machine learning waterlogging vulnerability prediction, geospatial intelligence, citizen complaint management, and end-to-end maintenance tracking in a unified interface.

> **Transparency Note:** The prototype ships with a clearly labelled **Demonstration Mode** using Chennai-inspired sample wards and simulated AI/weather estimates until trained model weights and live APIs are connected.

---

## Problem Statement
Urban areas frequently suffer from flash flooding and severe waterlogging during heavy rainfall due to:
- Unmonitored storm drains choked with plastic waste, silt, and organic debris.
- Reactive rather than preventive municipal maintenance workflows.
- Fragmented citizen complaint tracking and lack of field verification.
- Limited geospatial visibility into recurring drainage hotspots and rainfall exposure.

---

## Proposed Solution
DrainVision AI provides a centralized, role-based smart-city platform that:
1. **Detects** drainage obstructions from uploaded photographs using computer vision.
2. **Predicts** waterlogging vulnerability scores using rainfall, drainage condition, and blockage severity.
3. **Maps** drainage health, complaints, and hotspots interactively on OpenStreetMap.
4. **Coordinates** citizens, field inspectors, maintenance technicians, and municipal administrators through a live work-order lifecycle.

---

## Key Features
- **20 Integrated Platform Modules** including Overview Dashboard, AI Drainage Detection, Waterlogging Prediction, Smart City Map, Drainage Monitoring, Public Complaints, Maintenance Management, Field Inspector Portal, Technician Workspace, AI Recommendations, Rainfall Intelligence, Hotspot Analysis, Historical Analytics, Reports & Downloads, Department Performance, User Management, Notifications, Audit Logs, Settings, and Help & Documentation.
- **Role-Based Access Experience:** Super Admin, Municipal Admin, Field Inspector, Maintenance Technician, and Citizen views.
- **Multilingual Interface:** Full **English** and **Tamil (தமிழ்)** Unicode support.
- **Duplicate Complaint Similarity Detection** & GPS location tagging.
- **Downloadable PDF Reports** (`jspdf` + `jspdf-autotable`) and **CSV Exports**.
- **Before-and-After Maintenance Photo Comparison** and full **Audit Trail**.

---

## AI and ML Technologies
- **Computer Vision:** YOLOv8 & OpenCV (`backend-python/services/image_analysis_service.py`) for classifying plastic waste, leaves/organic debris, solid waste accumulation, visible obstructions, and structural damage with bounding boxes.
- **Predictive Analytics:** Random Forest & XGBoost (`backend-python/services/risk_prediction_service.py`) via Scikit-learn for waterlogging risk scoring and contributing-factor explanations.
- **Advisory Engine:** Dynamic rule-based recommendation system derived from blockage severity, complaint recurrence, and pending verifications.

---

## Frontend and Backend Technologies
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Recharts, Leaflet + OpenStreetMap, Lucide Icons, jsPDF.
- **Node.js API Server (`server/`):** Express REST API with persistent local JSON storage (`server/data/db.json`) for zero-setup execution.
- **Python ML Backend (`backend-python/`):** FastAPI + Uvicorn service ready for production `.pt` and `.joblib` model artifacts.

---

## Project Architecture
```text
DrainVision-AI/
├── src/
│   ├── components/
│   │   ├── LandingPage.tsx          # Public hero & product overview
│   │   ├── pages/                   # All 20 dashboard & portal pages
│   │   └── ui/                      # Reusable Badges & LeafletMap
│   ├── i18n/                        # English & Tamil translations
│   ├── services/                    # REST API client
│   └── utils/                       # PDF & CSV export utilities
├── server/
│   ├── index.js                     # Express REST API & persistence
│   └── seedData.js                  # Chennai-inspired demo dataset
├── backend-python/
│   ├── main.py                      # FastAPI ML endpoints
│   ├── requirements.txt
│   └── services/                    # YOLO & RF/XGBoost service hooks
├── index.html
├── package.json
└── vite.config.ts
```

---

## Installation Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- *(Optional for ML backend)* **Python** 3.10+

### 1. Install Frontend & Node API Dependencies
```bash
npm install
```

### 2. *(Optional)* Install Python FastAPI ML Dependencies
```bash
cd backend-python
pip install -r requirements.txt
```

---

## How to Run the Application

### Start Full-Stack Prototype (React + Express API)
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:8000`

### Build for Production
```bash
npm run build
```

### *(Optional)* Run Python FastAPI ML Service Locally
```bash
cd backend-python
uvicorn main:app --reload --port 8000
```

---

## Production Deployment (Render Backend + Vercel Frontend)

### 1. Deploy Python FastAPI Backend on Render
1. Go to [Render Dashboard](https://dashboard.render.com/) → **New +** → **Web Service**.
2. Connect your GitHub repository (`poornima250298-ctrl/drainvision-AI`).
3. Configure the service (or use the included `render.yaml` Blueprint):
   - **Root Directory:** `backend-python`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/health`
4. Add Environment Variables in Render:
   - `ALLOWED_ORIGINS` = `https://drainvision-ai.vercel.app`
   - *(Optional)* `YOLO_MODEL_PATH`, `RISK_MODEL_PATH`, `WEATHER_API_KEY` when connecting real ML weights/APIs.
5. Deploy and copy your Render service URL (e.g. `https://drainvision-ai-api.onrender.com`).
6. Verify `https://<your-render-url>/health` returns `{"ok": true, ...}`.

### 2. Connect Vercel Frontend to Render Backend
1. Go to **Vercel Dashboard** → your **DrainVision AI** project → **Settings** → **Environment Variables**.
2. Add:
   - **Name:** `VITE_API_BASE_URL`
   - **Value:** `https://<your-render-url>` (without a trailing slash or `/api`, e.g., `https://drainvision-ai-api.onrender.com`)
   - **Environments:** Production, Preview, Development
3. Trigger a **Redeploy** in Vercel so Vite bundles the `VITE_API_BASE_URL` environment variable into the frontend.

---

## Screenshots Section
> *Add screenshots of your running application in a `docs/screenshots/` folder and link them below:*
- **Landing Page:** *(Capture at `http://localhost:5173/`)*
- **Overview Dashboard:** *(KPI cards, interactive map, and Recharts analytics)*
- **AI Drainage Detection:** *(Image upload with bounding-box overlay)*
- **Smart City Map:** *(Leaflet geospatial view with severity filters)*

---

## Future Enhancements
- Connect live IoT ultrasonic water-level sensors and municipal SCADA feeds.
- Train and deploy custom YOLOv8 weights on localized urban storm-drain datasets.
- Integrate live meteorological APIs (`WEATHER_API_KEY`) for real-time rainfall alerts.
- Enable production OAuth2/JWT authentication with PostgreSQL + PostGIS spatial indexing.
