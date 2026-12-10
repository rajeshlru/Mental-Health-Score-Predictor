
from datetime import datetime, timezone
import json

import os
from pathlib import Path
from typing import Any, List, Optional
import uuid

import joblib
import pandas as pd

from dotenv import load_dotenv
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
BASE_DIR = Path(__file__).resolve().parent

# Load private backend environment variables
load_dotenv(BASE_DIR / ".env")

MODEL_PATH = BASE_DIR / "Mental_Health_Model.pkl"

HISTORY_PATH = Path(
    os.getenv(
        "HISTORY_STORE_PATH",
        str(BASE_DIR / "history_records.json")
    )
)

ADMIN_KEY = os.getenv("ADMIN_KEY")

if not ADMIN_KEY:
    raise RuntimeError("ADMIN_KEY is missing from backend .env")

MAX_HISTORY_ITEMS = 500

TOP_10_COUNTRIES = {
    "Other",
    "India",
    "USA",
    "Canada",
    "Australia",
    "UK",
    "Germany",
    "Turkey",
    "Mexico",
    "France",
}

REQUIRED_COLUMNS = [
    "Age",
    "Gender",
    "Country",
    "Academic_Level",
    "Most_Used_Platform",
    "Purpose_Of_Use",
    "Avg_Daily_Usage_Hours",
    "Daily_Unlocks",
    "Study_Hours",
    "Physical_Activity_Hours",
    "Sleep_Hours_Per_Night",
    "Stress_Level",
]

app = FastAPI(title="MindPulse API", version="1.0.0")

raw_origins = os.getenv("ALLOWED_ORIGINS", "*")

origins = (
    [o.strip() for o in raw_origins.split(",") if o.strip()]
    if raw_origins != "*"
    else ["*"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    pipeline = joblib.load(MODEL_PATH)
except Exception as exc:
    raise RuntimeError(
        f"Failed to load {MODEL_PATH}: {exc}"
    ) from exc


class StudentInput(BaseModel):
    Age: int = Field(..., ge=15, le=45)
    Gender: str
    Country: str = "India"
    Academic_Level: str
    Most_Used_Platform: str
    Purpose_Of_Use: str
    Avg_Daily_Usage_Hours: float = Field(..., ge=0.0, le=24.0)
    Daily_Unlocks: int = Field(..., ge=0, le=1000)
    Study_Hours: float = Field(..., ge=0.0, le=18.0)
    Physical_Activity_Hours: float = Field(..., ge=-2.0, le=12.0)
    Sleep_Hours_Per_Night: float = Field(..., ge=0.0, le=16.0)
    Stress_Level: str


class HistoryCreatePayload(BaseModel):
    id: Optional[str] = None
    timestamp: Optional[str] = None
    platform: Optional[str] = None
    usage: Optional[float] = None
    sleep: Optional[float] = None
    stress: Optional[str] = None
    score: float
    tier: str
    inputs: Optional[dict[str, Any]] = None
    extra: Optional[dict[str, Any]] = None


def _load_history() -> List[dict[str, Any]]:
    if not HISTORY_PATH.exists():
        return []

    try:
        data = json.loads(
            HISTORY_PATH.read_text(encoding="utf-8")
        )

        return data if isinstance(data, list) else []

    except Exception:
        return []


def _save_history(items: List[dict[str, Any]]) -> None:
    HISTORY_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    HISTORY_PATH.write_text(
        json.dumps(items[:MAX_HISTORY_ITEMS], indent=2),
        encoding="utf-8"
    )


def _record_prediction(
    payload: StudentInput,
    score: float,
    tier: str
) -> dict[str, Any]:

    record = {
        "id": (
            f"{int(datetime.now(timezone.utc).timestamp() * 1000)}"
            f"-{uuid.uuid4().hex[:6]}"
        ),
        "timestamp": datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        ),
        "platform": payload.Most_Used_Platform,
        "usage": round(
            float(payload.Avg_Daily_Usage_Hours), 1
        ),
        "sleep": round(
            float(payload.Sleep_Hours_Per_Night), 1
        ),
        "stress": payload.Stress_Level,
        "score": score,
        "tier": tier,
        "inputs": payload.model_dump(),
    }

    existing = _load_history()
    updated = [record] + existing

    _save_history(updated)

    return record


def map_grouped_country(country: str) -> str:
    cleaned = (country or "").strip()

    return (
        cleaned
        if cleaned in TOP_10_COUNTRIES
        else "Other"
    )


def get_tier(score: float) -> str:
    if score >= 7.5:
        return "Thriving"

    if score >= 5.5:
        return "Moderate"

    return "At Risk"


def prepare_dataframe(rows: List[dict]) -> pd.DataFrame:
    df = pd.DataFrame(rows)

    df["Physical_Activity_Hours"] = (
        pd.to_numeric(
            df["Physical_Activity_Hours"],
            errors="coerce"
        )
        .fillna(0.0)
        .clip(lower=0.0)
    )

    df["Grouped_country"] = (
        df["Country"]
        .astype(str)
        .apply(map_grouped_country)
    )

    model_cols = [
        "Study_Hours",
        "Age",
        "Avg_Daily_Usage_Hours",
        "Daily_Unlocks",
        "Physical_Activity_Hours",
        "Sleep_Hours_Per_Night",
        "Stress_Level",
        "Gender",
        "Academic_Level",
        "Most_Used_Platform",
        "Purpose_Of_Use",
        "Grouped_country",
    ]

    return df[model_cols]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "MindPulse API",
        "model_loaded": pipeline is not None,
    }


@app.post("/predict")
def predict_single(payload: StudentInput):
    try:
        prepared = prepare_dataframe(
            [payload.model_dump()]
        )

        raw_pred = float(
            pipeline.predict(prepared)[0]
        )

        score = round(
            max(1.0, min(10.0, raw_pred)),
            2
        )

        tier = get_tier(score)

        record = _record_prediction(
            payload,
            score,
            tier
        )

        # Dataset median benchmarks.
        insights = {
            "usage_vs_median": round(
                payload.Avg_Daily_Usage_Hours - 5.0,
                1
            ),
            "sleep_vs_median": round(
                payload.Sleep_Hours_Per_Night - 6.6,
                1
            ),
            "unlocks_vs_median": int(
                payload.Daily_Unlocks - 171
            ),
            "study_vs_median": round(
                payload.Study_Hours - 2.8,
                1
            ),
        }

        return {
            "id": record["id"],
            "timestamp": record["timestamp"],
            "predicted_score": score,
            "tier": tier,
            "insights": insights,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {exc}"
        ) from exc


@app.get("/history")
def get_history():
    items = _load_history()

    return {
        "total": len(items),
        "items": items
    }


@app.post("/history")
def create_history_item(item: HistoryCreatePayload):
    record = {
        "id": item.id or (
            f"{int(datetime.now(timezone.utc).timestamp() * 1000)}"
            f"-{uuid.uuid4().hex[:6]}"
        ),
        "timestamp": item.timestamp or datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        ),
        "platform": item.platform,
        "usage": item.usage,
        "sleep": item.sleep,
        "stress": item.stress,
        "score": item.score,
        "tier": item.tier,
        "inputs": item.inputs,
        "extra": item.extra,
    }

    updated = [record] + _load_history()

    _save_history(updated)

    return {
        "ok": True,
        "item": record
    }


# DELETE ONE HISTORY RECORD
@app.delete("/history/{item_id}")
def delete_single_history_item(
    item_id: str,
    x_admin_key: Optional[str] = Header(default=None)
):
    expected_key = ADMIN_KEY.strip()
    provided_key = (x_admin_key or "").strip()

    if not provided_key or provided_key != expected_key:
        raise HTTPException(
            status_code=403,
            detail="Admin key required to delete history item."
        )

    items = _load_history()

    updated = [
        row for row in items
        if str(row.get("id")) != str(item_id)
    ]

    if len(updated) == len(items):
        raise HTTPException(
            status_code=404,
            detail="History record not found."
        )

    _save_history(updated)

    return {
        "ok": True,
        "deleted_id": item_id
    }


# DELETE ALL HISTORY RECORDS
@app.delete("/history")
def delete_all_history(
    x_admin_key: Optional[str] = Header(default=None)
):
    expected_key = ADMIN_KEY.strip()
    provided_key = (x_admin_key or "").strip()

    if not provided_key or provided_key != expected_key:
        raise HTTPException(
            status_code=403,
            detail="Admin key required to delete all history."
        )

    _save_history([])

    return {
        "ok": True,
        "deleted": True
    }


@app.post("/predict-batch")
async def predict_batch(file: UploadFile = File(...)):
    if (
        not file.filename
        or not file.filename.lower().endswith(".csv")
    ):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid .csv file."
        )

    try:
        raw_df = pd.read_csv(file.file)

    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Could not parse CSV: {exc}"
        ) from exc

    missing = [
        col for col in REQUIRED_COLUMNS
        if col not in raw_df.columns
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing)}"
        )

    try:
        prepared = prepare_dataframe(
            raw_df[REQUIRED_COLUMNS].to_dict(
                orient="records"
            )
        )

        preds = pipeline.predict(prepared)

        scored_rows = []

        for idx, row in raw_df.iterrows():
            s = round(
                max(1.0, min(10.0, float(preds[idx]))),
                2
            )

            scored_rows.append({
                "row": int(idx) + 1,
                "Age": int(row["Age"]) if pd.notna(row["Age"]) else None,
                "Gender": str(row["Gender"]),
                "Country": str(row["Country"]),
                "Academic_Level": str(row["Academic_Level"]),
                "Most_Used_Platform": str(row["Most_Used_Platform"]),
                "Purpose_Of_Use": str(row["Purpose_Of_Use"]),
                "Avg_Daily_Usage_Hours": round(
                    float(row["Avg_Daily_Usage_Hours"]), 1
                ),
                "Daily_Unlocks": int(row["Daily_Unlocks"]),
                "Study_Hours": round(
                    float(row["Study_Hours"]), 1
                ),
                "Physical_Activity_Hours": round(
                    max(0.0, float(row["Physical_Activity_Hours"])),
                    1
                ),
                "Sleep_Hours_Per_Night": round(
                    float(row["Sleep_Hours_Per_Night"]), 1
                ),
                "Stress_Level": str(row["Stress_Level"]),
                "predicted_score": s,
                "tier": get_tier(s),
            })

        total = len(scored_rows)

        avg_score = (
            round(
                sum(
                    r["predicted_score"]
                    for r in scored_rows
                ) / total,
                2
            )
            if total
            else 0.0
        )

        at_risk_count = sum(
            1 for r in scored_rows
            if r["tier"] == "At Risk"
        )

        moderate_count = sum(
            1 for r in scored_rows
            if r["tier"] == "Moderate"
        )

        thriving_count = sum(
            1 for r in scored_rows
            if r["tier"] == "Thriving"
        )

        return {
            "total_records": total,
            "average_score": avg_score,
            "thriving_count": thriving_count,
            "moderate_count": moderate_count,
            "at_risk_count": at_risk_count,
            "at_risk_pct": round(
                (at_risk_count / total) * 100,
                1
            ) if total else 0.0,
            "results": scored_rows,
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Batch scoring failed: {exc}"
        ) from exc
