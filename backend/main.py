from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from decimal import Decimal
import psycopg2
import time

app = FastAPI()

# Enable CORS from anywhere for simplicity (adjust in prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Wait for DB (in k8s startup race conditions)
time.sleep(5)

# Read DB credentials from environment variables
DB_HOST = os.getenv("DB_HOST", "postgres")
DB_NAME = os.getenv("DB_NAME", "currencydb")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "postgres")

# Connect to Postgres
conn = psycopg2.connect(
    host=DB_HOST,
    database=DB_NAME,
    user=DB_USER,
    password=DB_PASSWORD
)

class ConvertRequest(BaseModel):
    from_currency: str
    to_currency: str
    amount: Decimal

@app.get("/currencies")
def get_currencies():
    with conn.cursor() as cur:
        cur.execute("SELECT currency FROM exchange_rates ORDER BY currency")
        return [row[0] for row in cur.fetchall()]

@app.post("/convert")
def convert(req: ConvertRequest):
    with conn.cursor() as cur:
        cur.execute("SELECT rate FROM exchange_rates WHERE currency=%s", (req.from_currency.upper(),))
        fr = cur.fetchone()
        cur.execute("SELECT rate FROM exchange_rates WHERE currency=%s", (req.to_currency.upper(),))
        tr = cur.fetchone()

    if not fr or not tr:
        raise HTTPException(status_code=400, detail="Unsupported currency")

    result = (req.amount / fr[0]) * tr[0]
    return {"result": round(result, 4)}
