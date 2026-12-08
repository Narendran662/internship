"""
Currency Converter — Python FastAPI + SQLite Backend
Run with: python backend.py  (or: uvicorn backend:app --reload)
"""

import json
import os
import sqlite3
from typing import Any, Dict, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "currency_app.db")

app = FastAPI(title="Currency Converter API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class HistoryEntry(BaseModel):
    id: Optional[int] = None
    amount: float
    from_currency: Optional[str] = None
    to_currency: Optional[str] = None
    converted: float
    rate: float
    savedAt: str


class ChatRequest(BaseModel):
    message: str


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS app_kv (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
        """
    )
    for k, default_val in [("history", []), ("prefs", {"from": "USD", "to": "INR", "amount": 100})]:
        if conn.execute("SELECT 1 FROM app_kv WHERE key = ?", (k,)).fetchone() is None:
            conn.execute("INSERT INTO app_kv (key, value) VALUES (?, ?)", (k, json.dumps(default_val)))
    conn.commit()
    conn.close()


def read_kv(key: str, default: Any = None) -> Any:
    conn = get_db()
    row = conn.execute("SELECT value FROM app_kv WHERE key = ?", (key,)).fetchone()
    conn.close()
    return json.loads(row["value"]) if row else default


def write_kv(key: str, value: Any) -> None:
    conn = get_db()
    conn.execute("INSERT OR REPLACE INTO app_kv (key, value) VALUES (?, ?)", (key, json.dumps(value)))
    conn.commit()
    conn.close()


init_db()


@app.get("/")
def serve_index():
    return FileResponse(os.path.join(BASE_DIR, "index.html"))


@app.get("/api/health")
def health():
    return {"status": "ok", "framework": "FastAPI", "database": DB_PATH}


@app.get("/api/history")
def get_history():
    return read_kv("history", [])


@app.post("/api/history", status_code=201)
def add_history(entry: Dict[str, Any]):
    history = read_kv("history", [])
    history = [entry, *history][:8]
    write_kv("history", history)
    return entry


@app.delete("/api/history")
def clear_history():
    write_kv("history", [])
    return {"status": "cleared"}


@app.delete("/api/history/{entry_id}")
def delete_history_item(entry_id: int):
    history = read_kv("history", [])
    new_history = [h for h in history if h.get("id") != entry_id]
    if len(new_history) == len(history):
        raise HTTPException(status_code=404, detail="History entry not found")
    write_kv("history", new_history)
    return {"deleted": entry_id}


@app.get("/api/prefs")
def get_prefs():
    return read_kv("prefs", {"from": "USD", "to": "INR", "amount": 100})


@app.put("/api/prefs")
def save_prefs(prefs: Dict[str, Any]):
    write_kv("prefs", prefs)
    return {"status": "saved", "prefs": prefs}


@app.post("/api/chat")
def ai_assistant_chat(req: ChatRequest):
    msg = (req.message or "").strip().lower()
    if not msg:
        return {"reply": "Ask me about your saved conversions, currency preferences, or how to use the converter!"}

    history = read_kv("history", [])
    prefs = read_kv("prefs", {})

    if any(k in msg for k in ["history", "recent", "saved", "last"]):
        if not history:
            return {"reply": "You have no saved conversions yet. Convert an amount and click 'Save to Recent'."}
        lines = [
            f"• {h.get('amount')} {h.get('from')} → {round(float(h.get('converted', 0)), 2)} {h.get('to')} (Rate: {h.get('rate')})"
            for h in history[:5]
        ]
        return {"reply": "Recent saved conversions:\n" + "\n".join(lines)}

    if any(k in msg for k in ["pref", "default", "current", "pair"]):
        return {
            "reply": f"Current saved preference: {prefs.get('amount', 100)} {prefs.get('from', 'USD')} → {prefs.get('to', 'INR')}."
        }

    return {
        "reply": (
            f"I'm your Currency AI Assistant! You have {len(history)} saved conversion(s). "
            "Try asking about 'history', 'recent conversions', or 'current pair'."
        )
    }


app.mount("/", StaticFiles(directory=BASE_DIR), name="static")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend:app", host="127.0.0.1", port=8000, reload=True)
