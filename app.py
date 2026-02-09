import os
import logging
from datetime import datetime
from typing import Optional, List, Dict, Any

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================================
#  Global settings
# ============================================================

LOG_FILE = "predictions_log.csv"
DATA_FILE = "framingham.csv"  # <-- put your downloaded CSV with this name


# ============================================================
#  Model training (Framingham)
# ============================================================

def train_model(return_splits: bool = False):
    # Load Framingham dataset
    df = pd.read_csv("framingham.csv")
    

    # Rename 'male' column to 'sex' to match API expectations
    if 'male' in df.columns:
        df = df.rename(columns={'male': 'sex'})

    # Drop rows with missing values for simplicity (you can improve this later)
    df = df.dropna()

    # Target
    y = df["TenYearCHD"]

    # Features used for model
    feature_cols = [
        "age",
        "sex",
        "currentSmoker",
        "cigsPerDay",
        "BPMeds",
        "prevalentStroke",
        "prevalentHyp",
        "diabetes",
        "totChol",
        "sysBP",
        "diaBP",
        "BMI",
        "heartRate",
        "glucose",
    ]

    X = df[feature_cols]

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.3, random_state=42, stratify=y
    )

    # Scale numeric features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Logistic Regression
    model = LogisticRegression(max_iter=1000)
    model.fit(X_train_scaled, y_train)

    train_acc = accuracy_score(y_train, model.predict(X_train_scaled))
    test_acc = accuracy_score(y_test, model.predict(X_test_scaled))

    if return_splits:
        return (
            model,
            scaler,
            feature_cols,
            train_acc,
            test_acc,
            X_test,
            y_test,
        )

    return model, scaler, feature_cols, train_acc, test_acc


# ============================================================
#  Metrics, confusion matrix, ROC – for report
# ============================================================

if __name__ == "__main__":
    from sklearn.metrics import (
        confusion_matrix,
        ConfusionMatrixDisplay,
        classification_report,
        f1_score,
        precision_score,
        recall_score,
        roc_auc_score,
        roc_curve,
    )
    import matplotlib.pyplot as plt
    import numpy as np

    (
        model,
        scaler,
        feature_cols,
        train_acc,
        test_acc,
        X_test,
        y_test,
    ) = train_model(return_splits=True)

    X_test_scaled = scaler.transform(X_test)

    y_pred = model.predict(X_test_scaled)
    y_proba = model.predict_proba(X_test_scaled)[:, 1]

    print(f"Training accuracy : {train_acc:.3f}")
    print(f"Test accuracy     : {test_acc:.3f}")
    print(f"Precision         : {precision_score(y_test, y_pred):.3f}")
    print(f"Recall            : {recall_score(y_test, y_pred):.3f}")
    print(f"F1-score          : {f1_score(y_test, y_pred):.3f}")
    print(f"ROC-AUC           : {roc_auc_score(y_test, y_proba):.3f}")

    print("\nClassification report:\n")
    print(classification_report(y_test, y_pred, digits=3))

    # Probability distribution – can mention in report
    print("\n=== Probability distribution on test set ===")
    print("Min prob :", np.min(y_proba))
    print("Max prob :", np.max(y_proba))
    print("Mean prob:", np.mean(y_proba))
    print("33rd percentile:", np.percentile(y_proba, 33))
    print("66th percentile:", np.percentile(y_proba, 66))

    os.makedirs("images", exist_ok=True)

    # Confusion matrix plot
    cm = confusion_matrix(y_test, y_pred)
    disp = ConfusionMatrixDisplay(confusion_matrix=cm)
    disp.plot()
    plt.title("Confusion Matrix - Logistic Regression (Framingham)")
    plt.tight_layout()
    plt.savefig("images/confusion_matrix_logreg.png", dpi=300)
    plt.show()

    # ROC curve plot
    fpr, tpr, _ = roc_curve(y_test, y_proba)
    roc_auc = roc_auc_score(y_test, y_proba)

    plt.figure()
    plt.plot(fpr, tpr, label=f"ROC curve (AUC = {roc_auc:.2f})")
    plt.plot([0, 1], [0, 1], linestyle="--", label="Random guess")
    plt.xlabel("False Positive Rate")
    plt.ylabel("True Positive Rate")
    plt.title("ROC Curve - Logistic Regression (Framingham)")
    plt.legend()
    plt.tight_layout()
    plt.savefig("images/roc_curve.png", dpi=300)
    plt.show()


# Train at startup for API use
model, scaler, feature_cols, train_acc, test_acc = train_model()


# ============================================================
#  Helper functions
# ============================================================

def categorize_risk(prob: float) -> str:
    # Simple thresholds – you can refine based on percentiles if you want
    if prob < 0.2:
        return "Low"
    elif prob < 0.5:
        return "Moderate"
    return "High"


def compute_bmi(weight_kg: float, height_cm: float):
    if height_cm <= 0:
        return None, "Invalid height"
    height_m = height_cm / 100.0
    bmi = weight_kg / (height_m ** 2)
    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"
    return bmi, category


def save_prediction_log(
    name: str,
    bmi: Optional[float],
    bmi_cat: str,
    age: int,
    sex: int,
    prob_heart: float,
    risk_category: str,
    extra_dict: Dict[str, Any],
) -> None:
    # Define the expected columns in a consistent order
    expected_columns = [
        "timestamp",
        "name",
        "age",
        "sex",
        "bmi",
        "bmi_category",
        "prob_heart_disease",
        "risk_category",
        "currentSmoker",
        "cigsPerDay",
        "BPMeds",
        "prevalentStroke",
        "prevalentHyp",
        "diabetes",
        "totChol",
        "sysBP",
        "diaBP",
        "BMI",
        "heartRate",
        "glucose",
    ]
    
    row = {
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "name": name,
        "age": age,
        "sex": sex,
        "bmi": bmi,
        "bmi_category": bmi_cat,
        "prob_heart_disease": prob_heart,
        "risk_category": risk_category,
    }
    row.update(extra_dict)

    # Create DataFrame with only expected columns
    df_row = pd.DataFrame([row])
    
    # Ensure all expected columns exist (fill missing with None)
    for col in expected_columns:
        if col not in df_row.columns:
            df_row[col] = None
    
    # Reorder columns to match expected order
    df_row = df_row[expected_columns]

    # Append to existing CSV or create new one
    if os.path.exists(LOG_FILE):
        try:
            df_old = pd.read_csv(LOG_FILE)
            # If old CSV has different columns, keep only expected ones
            for col in expected_columns:
                if col not in df_old.columns:
                    df_old[col] = None
            df_old = df_old[expected_columns]
            df_new = pd.concat([df_old, df_row], ignore_index=True)
        except Exception as e:
            # If reading fails, start fresh with new row
            logger.warning(f"Could not read existing CSV. Starting fresh. Error: {e}")
            df_new = df_row
    else:
        df_new = df_row

    # Write to CSV with explicit error handling
    try:
        df_new.to_csv(LOG_FILE, index=False)
        logger.info(f"Prediction saved to {LOG_FILE}")
    except Exception as e:
        logger.error(f"Error saving prediction to CSV: {e}")
        raise


def load_history(name: Optional[str] = None) -> Optional[pd.DataFrame]:
    if not os.path.exists(LOG_FILE):
        return None

    df = pd.read_csv(LOG_FILE)
    if name and name.strip():
        df = df[df["name"].str.lower() == name.strip().lower()]

    return df if not df.empty else None


# Build a DataFrame row for API prediction
def build_sample_df(inputs: Dict[str, Any]) -> pd.DataFrame:
    return pd.DataFrame([inputs])


# ============================================================
#  Pydantic models – UPDATED for Framingham
# ============================================================

class AssessmentRequest(BaseModel):
    name: Optional[str] = Field(None, description="Used for history tracking.")
    height_cm: float = Field(..., ge=100, le=250)
    weight_kg: float = Field(..., ge=30, le=200)

    age: int = Field(..., ge=18, le=90)
    sex: int = Field(..., ge=0, le=1)
    currentSmoker: int = Field(..., ge=0, le=1)
    cigsPerDay: float = Field(..., ge=0, le=100)
    BPMeds: int = Field(..., ge=0, le=1)
    prevalentStroke: int = Field(..., ge=0, le=1)
    prevalentHyp: int = Field(..., ge=0, le=1)
    diabetes: int = Field(..., ge=0, le=1)
    totChol: float = Field(..., ge=100, le=700)
    sysBP: float = Field(..., ge=80, le=250)
    diaBP: float = Field(..., ge=40, le=150)
    heartRate: float = Field(..., ge=40, le=220)
    glucose: float = Field(..., ge=40, le=400)


# ============================================================
#  FastAPI app setup
# ============================================================

app = FastAPI(
    title="Framingham Heart Risk API",
    description="Logistic regression Ten-Year CHD risk predictor (Framingham). Educational use only.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all during dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
#  Routes
# ============================================================

@app.get("/")
def root():
    return {
        "message": "Framingham Heart Risk API is running.",
        "endpoints": ["/predict (POST)", "/history (GET)", "/metrics (GET)", "/download-csv (GET)"],
    }


@app.get("/metrics")
def metrics():
    return {
        "train_accuracy": train_acc,
        "test_accuracy": test_acc,
        "model": "LogisticRegression (Framingham)",
    }


@app.post("/predict")
def predict(req: AssessmentRequest):
    # Compute BMI from height & weight
    bmi, bmi_cat = compute_bmi(req.weight_kg, req.height_cm)

    # Build input compatible with training features
    inputs = {
        "age": req.age,
        "sex": req.sex,
        "currentSmoker": req.currentSmoker,
        "cigsPerDay": req.cigsPerDay,
        "BPMeds": req.BPMeds,
        "prevalentStroke": req.prevalentStroke,
        "prevalentHyp": req.prevalentHyp,
        "diabetes": req.diabetes,
        "totChol": req.totChol,
        "sysBP": req.sysBP,
        "diaBP": req.diaBP,
        "BMI": bmi,
        "heartRate": req.heartRate,
        "glucose": req.glucose,
    }

    sample = build_sample_df(inputs)
    sample_scaled = scaler.transform(sample)

    prob = float(model.predict_proba(sample_scaled)[0, 1])  # Prob of TenYearCHD = 1
    risk_category = categorize_risk(prob)

    # Save to history
    save_prediction_log(
        name=req.name if req.name else "Anonymous",
        bmi=bmi,
        bmi_cat=bmi_cat,
        age=req.age,
        sex=req.sex,
        prob_heart=prob,
        risk_category=risk_category,
        extra_dict=inputs,
    )

    return {
        "probability": prob,
        "risk_category": risk_category,
        "bmi": bmi,
        "bmi_category": bmi_cat,
    }


@app.get("/history")
def history(name: Optional[str] = None) -> List[Dict[str, Any]]:
    df = load_history(name)
    if df is None:
        return []
    df_sorted = df.sort_values("timestamp", ascending=False)
    return df_sorted.to_dict(orient="records")


@app.get("/download-csv")
def download_csv():
    """Download the predictions CSV file"""
    if not os.path.exists(LOG_FILE):
        raise HTTPException(status_code=404, detail="No predictions CSV file found. Make a prediction first.")
    
    try:
        return FileResponse(
            path=LOG_FILE,
            filename="predictions_log.csv",
            media_type="text/csv"
        )
    except Exception as e:
        logger.error(f"Error serving CSV file: {e}")
        raise HTTPException(status_code=500, detail=f"Error serving CSV file: {str(e)}")


# ============================================================
#  Uvicorn entrypoint
# ============================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
