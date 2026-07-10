import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import declarative_base, sessionmaker, Session
import bcrypt
from litellm import completion
from typing import List, Optional, Dict, Any

# Database setup
DATABASE_URL = "sqlite:///./prelegal.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(lifespan=lifespan)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class UserCreate(BaseModel):
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

@app.post("/api/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = bcrypt.hashpw(user.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    new_user = User(email=user.email, password_hash=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

@app.post("/api/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if not db_user or not bcrypt.checkpw(user.password.encode("utf-8"), db_user.password_hash.encode("utf-8")):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    return {"message": "Login successful", "token": "fake-jwt-token"}

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

class NDAFields(BaseModel):
    partyAName: Optional[str] = None
    partyAAddress: Optional[str] = None
    partyBName: Optional[str] = None
    partyBAddress: Optional[str] = None
    effectiveDate: Optional[str] = None
    purpose: Optional[str] = None
    governingState: Optional[str] = None

class ChatResponseData(BaseModel):
    reply: str
    nda_fields: NDAFields

@app.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
    system_prompt = {
        "role": "system",
        "content": (
            "You are a helpful AI legal assistant drafting a Mutual Non-Disclosure Agreement (NDA). "
            "Converse with the user to extract these fields: Party A Name, Party A Address, Party B Name, "
            "Party B Address, Effective Date, Purpose, and Governing State. "
            "Ask clarifying questions one or two at a time. Do not overwhelm the user. "
            "Always output a JSON object with 'reply' (your response to the user) and 'nda_fields' (the current known values, leaving unknown fields as null)."
        )
    }
    
    messages = [system_prompt] + [{"role": m.role, "content": m.content} for m in request.messages]
    
    if not os.environ.get("OPENROUTER_API_KEY"):
        return {
            "reply": "API key not set. Please set OPENROUTER_API_KEY in the environment.",
            "nda_fields": {}
        }
        
    try:
        # We use litellm with response_format to ensure we get the JSON back
        response = completion(
            model="openrouter/openai/gpt-oss-120b",
            messages=messages,
            response_format=ChatResponseData
        )
        
        content = response.choices[0].message.content
        if isinstance(content, str):
            import json
            data = json.loads(content)
            return data
        else:
            # If litellm parses it automatically
            return content
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount frontend
frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "out")
if os.path.exists(frontend_dir):
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
else:
    @app.get("/")
    def read_root():
        return {"message": "Frontend not built yet. Run 'npm run build' in frontend directory."}
