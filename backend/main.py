from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import json
import os
import shutil
from typing import List, Optional
from pydantic import BaseModel

app = FastAPI()

# Enable CORS for frontend connectivity
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_FILE = "database.json"
UPLOAD_DIR = "uploads"

if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Serve uploaded files
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

def load_db():
    if not os.path.exists(DB_FILE):
        return {"products": [], "orders": []}
    with open(DB_FILE, "r") as f:
        return json.load(f)

def save_db(data):
    with open(DB_FILE, "w") as f:
        json.dump(data, f, indent=4)

@app.get("/products")
async def get_products():
    db = load_db()
    return db["products"]

@app.post("/products/update")
async def update_product(id: str = Form(...), price: float = Form(...)):
    db = load_db()
    for p in db["products"]:
        if p["id"] == id:
            p["price"] = price
            save_db(db)
            return {"status": "success"}
    raise HTTPException(status_code=404, detail="Product not found")

@app.post("/products/update-image")
async def update_product_image(id: str = Form(...), image_url: str = Form(...)):
    db = load_db()
    for p in db["products"]:
        if p["id"] == id:
            p["image"] = image_url
            save_db(db)
            return {"status": "success"}
    raise HTTPException(status_code=404, detail="Product not found")

@app.get("/orders")
async def get_orders():
    db = load_db()
    return db["orders"]

@app.post("/orders")
async def place_order(order: dict):
    db = load_db()
    db["orders"].append(order)
    save_db(db)
    return {"status": "success", "order_id": order.get("id")}

@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"url": f"backend/uploads/{file.filename}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
