import sqlite3
import pandas as pd
from datetime import datetime

DB_NAME = "stocksight.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Create products table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS products (
        product_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        current_stock INTEGER NOT NULL,
        lead_time_days INTEGER NOT NULL,
        is_perishable BOOLEAN NOT NULL
    )
    ''')
    
    # Create sales table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_date DATE NOT NULL,
        product_id TEXT,
        quantity INTEGER NOT NULL,
        unit_price REAL,
        FOREIGN KEY(product_id) REFERENCES products(product_id)
    )
    ''')
    
    # Insert demo data if empty
    cursor.execute("SELECT COUNT(*) FROM products")
    if cursor.fetchone()[0] == 0:
        demo_products = [
            ("prod_001", "Diwali Gift Pack", 45, 5, False),
            ("prod_002", "Candles", 200, 3, False),
            ("prod_003", "Decorative Lamps", 30, 7, False),
            ("prod_004", "Sweets Box (Premium)", 0, 5, False)
        ]
        cursor.executemany(
            "INSERT INTO products (product_id, name, current_stock, lead_time_days, is_perishable) VALUES (?, ?, ?, ?, ?)",
            demo_products
        )
    
    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn
