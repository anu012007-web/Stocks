# StockSight — AI-Powered Demand Forecasting Prototype

This is a functional prototype of StockSight, designed for small businesses to intelligently forecast inventory and receive alerts.

## Quickstart

1. Ensure Docker and docker-compose are installed.
2. Run `docker-compose up --build`
3. Access the dashboard at `http://localhost:3000`
4. The backend API is available at `http://localhost:8000`

## Features

- **Upload Data:** Drag & drop CSV parsing
- **AI Engine (Simulated):** Highlights seasonality (e.g. 3.2x Diwali Spikes)
- **Dashboard Alerts:** Traffic light system (🔴 Critical, 🟡 Warning, 🟢 Healthy)
- **WhatsApp Mock Interceptor:** Demonstrate plain language alert notifications.
