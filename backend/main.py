from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import io

from database import init_db, get_db_connection
from ai_engine import generate_forecast

app = FastAPI(title="StockSight AI")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DB on startup
@app.on_event("startup")
def startup_event():
    init_db()

class ForecastRequest(BaseModel):
    business_id: str
    product_id: str
    horizon_days: int

@app.post("/api/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")
    
    contents = await file.read()
    try:
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        columns = df.columns.tolist()
        
        # Simple heuristic mapping for demo
        mapping = {
            "date": next((col for col in columns if 'date' in col.lower()), None),
            "product": next((col for col in columns if 'product' in col.lower() or 'name' in col.lower()), None),
            "quantity": next((col for col in columns if 'qty' in col.lower() or 'quantity' in col.lower() or 'sales' in col.lower()), None)
        }
        
        return {
            "message": "File processed successfully",
            "preview": df.head(3).to_dict(orient="records"),
            "suggested_mapping": mapping,
            "total_rows": len(df)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/forecast")
async def get_forecast(req: ForecastRequest):
    conn = get_db_connection()
    product = conn.execute("SELECT * FROM products WHERE product_id = ?", (req.product_id,)).fetchone()
    conn.close()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    return generate_forecast(product['name'], product['current_stock'], product['lead_time_days'])

@app.get("/api/dashboard")
async def get_dashboard():
    conn = get_db_connection()
    products = conn.execute("SELECT * FROM products").fetchall()
    conn.close()
    
    results = []
    for p in products:
        forecast_data = generate_forecast(p['name'], p['current_stock'], p['lead_time_days'])
        forecast_data['product_id'] = p['product_id']
        forecast_data['current_stock'] = p['current_stock']
        results.append(forecast_data)
        
    return results

class WhatsappRequest(BaseModel):
    product_name: str
    alert_level: str
    recommendation: str

@app.post("/api/whatsapp-mock")
async def mock_whatsapp(req: WhatsappRequest):
    return {
        "status": "sent",
        "message": f"StockSight Alert: {req.product_name} — {req.alert_level}. {req.recommendation}"
    }

@app.get("/")
def read_root():
    return {"message": "StockSight API is running"}
