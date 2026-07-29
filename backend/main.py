from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_connection, init_db

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()
class TitleCreate(BaseModel):
    name: str
class EntryCreate(BaseModel):
    title_id:int
    description:str

@app.get("/titles")
def get_titles():
    conn = get_connection()
    rows = conn.execute("SELECT id, name FROM titles").fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.post("/titles")
def create_title(title: TitleCreate):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO titles (name) VALUES (?)", (title.name,))
        conn.commit()
        new_id = cursor.lastrowid
    except Exception:
        conn.close()
        raise HTTPException(status_code=400, detail="Title already exists")
    conn.close()
    return {"id": new_id, "name": title.name}

@app.post("/entries")
def create_entry(entry: EntryCreate):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO entries (title_id, description) VALUES (?, ?)",
        (entry.title_id, entry.description),
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return {"id": new_id, "title_id": entry.title_id, "description": entry.description}