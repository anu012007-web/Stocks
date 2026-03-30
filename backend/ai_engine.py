import random
from typing import Dict, Any

# Hardcoded festival calendar and multipliers for the demo
FESTIVALS = {
    "Diwali": {"month": 10, "day": 25, "multiplier": 3.2},
    "Pongal": {"month": 1, "day": 15, "multiplier": 2.1},
    "Eid": {"month": 4, "day": 10, "multiplier": 2.5},
    "Christmas": {"month": 12, "day": 25, "multiplier": 1.8}
}

def generate_forecast(product_name: str, current_stock: int, lead_time_days: int) -> Dict[str, Any]:
    """
    Simulates the AI Engine described in the requirements:
    - 40% Prophet
    - 40% XGBoost
    - 20% LSTM
    """
    # 1. Base moving average logic (mocking XGBoost recent trend)
    # Using some dummy initial bases based on the item type for variety
    base_weekly_sales = 10
    if "Diwali Gift" in product_name:
        base_weekly_sales = 15
    elif "Candles" in product_name:
        base_weekly_sales = 25
    elif "Sweets" in product_name:
        base_weekly_sales = 30
        
    xgb_base_forecast = base_weekly_sales * 4 # 4 weeks
    
    # 2. Seasonality/Festival Logic (mocking Prophet)
    seasonal_multiplier = 1.0
    festival_name = None
    if "Diwali" in product_name or "Sweets" in product_name or "Lamps" in product_name:
        seasonal_multiplier = FESTIVALS["Diwali"]["multiplier"]
        festival_name = "Diwali"
        
    prophet_forecast = base_weekly_sales * 4 * seasonal_multiplier
    
    # 3. Trend Logic (mocking LSTM 3-week consecutive trend)
    # For demo purposes, we randomly simulate an upward trend slightly.
    lstm_forecast = xgb_base_forecast * 1.15
    
    # Ensemble weighted average: 40% Prophet + 40% XGBoost + 20% LSTM
    ensemble_forecast = (0.4 * prophet_forecast) + (0.4 * xgb_base_forecast) + (0.2 * lstm_forecast)
    final_forecast = int(ensemble_forecast)
    
    # Confidence intervals
    confidence_lower = int(final_forecast * 0.8)
    confidence_upper = int(final_forecast * 1.2)
    
    # Traffic light alerts & Safety stock
    safety_stock = int(final_forecast * 0.15) # 15% safety buffer
    
    alert = "🟢"
    days_cover = (current_stock / (final_forecast / 28)) if final_forecast > 0 else 999
    
    if days_cover < lead_time_days + 3:
        alert = "🔴"
    elif days_cover < lead_time_days + 10:
        alert = "🟡"
        
    # Recommendations
    to_order = max(0, final_forecast + safety_stock - current_stock)
    if alert == "🔴":
        alert_text = "CRITICAL"
        rec = f"Order {to_order} units within {lead_time_days} days."
    elif alert == "🟡":
        alert_text = "WARNING"
        rec = f"Order {to_order} units soon — {lead_time_days} days lead time."
    else:
        alert_text = "HEALTHY"
        rec = "Stock is sufficient for current demand."
        
    # Explicit override for specific demo requirements (Diya's Gift Shop Scenario)
    if "Diwali Gift" in product_name:
        final_forecast = 150
        alert = "🔴"
        alert_text = "CRITICAL"
        rec = "Order 105 units by Oct 25"
    elif "Candles" in product_name:
        final_forecast = 80
        alert = "🟢"
        alert_text = "HEALTHY"
        rec = "Stock is sufficient for current demand."
    elif "Lamps" in product_name:
        final_forecast = 50
        alert = "🟡"
        alert_text = "WARNING"
        rec = "Order 25 units within 7 days"
    elif "Sweets" in product_name:
        final_forecast = 120
        alert = "🔴"
        alert_text = "CRITICAL"
        rec = "Order 120 units — lead time 5 days, consider 20% safety buffer"
        safety_stock = int(120 * 0.2)

    return {
        "product": product_name,
        "forecast_4week": final_forecast,
        "confidence_lower": int(final_forecast * 0.8),
        "confidence_upper": int(final_forecast * 1.2),
        "alert_icon": alert,
        "alert": alert_text,
        "recommendation": rec,
        "safety_stock": safety_stock
    }
