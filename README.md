# 🏥 Hospital Readmission Risk Assistant

[![React](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite-61DAFB?logo=react&logoColor=black)](readmission-app/frontend)
[![.NET](https://img.shields.io/badge/Backend-.NET%2010%20Web%20API-512BD4?logo=dotnet&logoColor=white)](readmission-app/backend)
[![FastAPI](https://img.shields.io/badge/ML%20Service-FastAPI%20%7C%20XGBoost-009688?logo=fastapi&logoColor=white)](readmission-app/ml-service)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A clinical decision support application designed to estimate **30-day all-cause hospital readmission risk** for diabetic inpatients at the time of discharge. Powered by a calibrated **XGBoost** model with **SHAP explainability**, an enterprise **ASP.NET Core** backend, and a modern **React** clinical dashboard.

---

## 📌 Architecture Overview

```mermaid
flowchart TD
    User["👤 Clinician / Care Coordinator"]
    Frontend["💻 Frontend (React 19 + Vite)<br/>Port: 5173"]
    Backend["⚙️ Backend API (ASP.NET Core Web API)<br/>Port: 5080"]
    MLService["🧠 ML Service (FastAPI + Python)<br/>Port: 8000"]
    ModelBundle[("📦 Model Bundle<br/>XGBoost Pipeline + SHAP Values")]

    User -->|Browser UI| Frontend
    Frontend -->|REST API /api| Backend
    Backend -->|Internal HTTP /predict| MLService
    MLService -->|Inference & Feature Attribution| ModelBundle
```

### System Services & Default Ports

| Component | Technology | Directory | Default Port | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | React 19, Vite | `readmission-app/frontend` | `http://localhost:5173` | Responsive clinical dashboard, EHR export, dark mode |
| **Backend** | .NET 10 (C#) | `readmission-app/backend/ReadmissionApi` | `http://localhost:5080` | Gateway API, validation, in-memory audit store |
| **ML Service** | Python 3, FastAPI, XGBoost | `readmission-app/ml-service` | `http://localhost:8000` | Model inference, SHAP explanations, calibration |
| **Resources** | Data & Documentation | `resources/` | — | Datasets, Jupyter pipeline notebooks, and project reports |

---

## ✨ Features

- **🎯 3-Tier Risk Stratification**:
  - **Low Risk (<9.7%)**: Standard routine 30-day discharge follow-up.
  - **Medium Risk (9.7% – 18.3%)**: 14-day outpatient appointment and pharmacy reconciliation.
  - **High Risk (>18.3%)**: Prioritized for **Transitional Care Management (TCM)** and 48–72h outreach call.
- **🔍 Explainable AI (XAI)**: Individualized SHAP feature attribution highlights the top factors driving the score up (▲) or down (▼).
- **📋 Actionable Clinical Care Plan**: Real-time checklists customized to the patient's risk tier.
- **⚡ EHR Integration Ready**: 1-click **"Copy EHR Note"** for Epic/Cerner discharge documentation and **"Print Sheet"** for clinical handoffs.
- **📊 Real-Time Form Tracker**: Live completion status tracking required fields with instant section navigation.
- **🌓 Dark / Light Mode**: WCAG-compliant high-contrast theme toggle for dim clinical environments.
- **📜 Prediction Audit History**: In-memory session history with search, tier filtering, and CSV export.

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18.0 or higher) & `npm`
- **.NET 10 SDK** ([Download .NET 10](https://dotnet.microsoft.com/download))
- **Python** (v3.10 to v3.12 recommended) & `pip`

---

### Step 1: Start the ML Service (FastAPI)

1. Open a new terminal and navigate to the `ml-service` directory:
   ```bash
   cd readmission-app/ml-service
   ```

2. (Recommended) Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate       # On Windows: venv\Scripts\activate
   ```

3. Install the pinned dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the FastAPI server on port `8000`:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *Health check:* Verify at [http://localhost:8000/health](http://localhost:8000/health).

---

### Step 2: Start the Backend (.NET Web API)

1. Open a second terminal and navigate to the backend directory:
   ```bash
   cd readmission-app/backend/ReadmissionApi
   ```

2. Restore and run the application:
   ```bash
   dotnet run --launch-profile http
   ```
   *API Status:* Running on [http://localhost:5080](http://localhost:5080).  
   *Health endpoint:* [http://localhost:5080/api/health](http://localhost:5080/api/health).

---

### Step 3: Start the Frontend (React + Vite)

1. Open a third terminal and navigate to the frontend directory:
   ```bash
   cd readmission-app/frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 🧪 Pre-Configured Demo Scenarios

The bottom action bar contains one-click test cases:
- **Low-risk scenario**: Encounter `337778618` — 0 prior inpatient stays, 2-day stay, baseline readmission rate (~6.9%).
- **Moderate-risk scenario**: Encounter `248910452` — 1 prior inpatient visit, emergency admission, 4-day stay (~11.7%).
- **High-risk scenario**: Encounter `134913114` — 9 prior inpatient visits, 10-day stay, Nephrology admission (~22.3%+).

---

## 🤖 Model Specifications

- **Dataset**: Diabetes 130-US Hospitals (1999–2008), 79,309 training encounters.
- **Model Family**: XGBoost Classifier (scikit-learn pipeline, isotonic probability calibration).
- **Discrimination**: Test ROC-AUC `0.665` (95% CI 0.651–0.679), PR-AUC `0.227`.
- **Top Predictors (SHAP)**:
  1. `number_inpatient` (Inpatient admissions in prior 12 months)
  2. `discharge_group` (Discharge destination)
  3. `total_prior_visits` (Emergency + outpatient + inpatient count)
  4. `diag_1_group` (Primary ICD-9 diagnosis classification)
  5. `time_in_hospital` (Length of stay)

---

## 🩺 Clinical Disclaimer

> **For Decision Support Only:** This application is intended solely as an advisory instrument to assist clinical care teams and discharge coordinators in prioritizing transitional care resources. It **does not** constitute medical diagnosis, treatment planning, or replacement for qualified clinical judgement.
