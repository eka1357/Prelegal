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

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String, index=True) # Using email for simplicity in mapping to user
    document_name = Column(String)
    content = Column(String) # The generated text or JSON
    created_at = Column(String)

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
    
    # We will just return the email as token for this simple setup
    return {"message": "Login successful", "token": user.email}

@app.get("/api/template/{document_name}")
def get_template(document_name: str):
    import json
    catalog_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "catalog.json")
    with open(catalog_path, "r", encoding="utf-8") as f:
        catalog = json.load(f)
    
    template_files = [d["filename"] for d in catalog if d["name"] == document_name]
    if not template_files:
        raise HTTPException(status_code=404, detail="Template not found")
        
    content_parts = []
    for template_file in template_files:
        template_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "templates", template_file)
        if os.path.exists(template_path):
            with open(template_path, "r", encoding="utf-8") as f:
                content_parts.append(f.read())
        else:
            raise HTTPException(status_code=404, detail=f"Template file {template_file} missing")
            
    return {"content": "\n\n".join(content_parts)}

class SaveDocumentRequest(BaseModel):
    user_email: str
    document_name: str
    content: str

@app.post("/api/documents")
def save_document(req: SaveDocumentRequest, db: Session = Depends(get_db)):
    import datetime
    doc = Document(
        user_email=req.user_email,
        document_name=req.document_name,
        content=req.content,
        created_at=datetime.datetime.now().isoformat()
    )
    db.add(doc)
    db.commit()
    return {"message": "Document saved successfully"}

@app.get("/api/documents")
def get_documents(user_email: str, db: Session = Depends(get_db)):
    docs = db.query(Document).filter(Document.user_email == user_email).all()
    return [{"id": d.id, "document_name": d.document_name, "content": d.content, "created_at": d.created_at} for d in docs]

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    document_name: Optional[str] = None

class ExtractedField(BaseModel):
    key: str
    value: str

class ChatResponseData(BaseModel):
    reply: str
    document_name: Optional[str]
    extracted_fields: List[ExtractedField]

@app.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
    import json
    
    # Load catalog
    catalog_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "catalog.json")
    with open(catalog_path, "r", encoding="utf-8") as f:
        catalog = json.load(f)
        
    catalog_info = json.dumps(catalog, indent=2)
    
    system_instruction = (
        "You are a helpful AI legal assistant drafting legal agreements. "
        f"You can generate the following documents:\n{catalog_info}\n\n"
        "Engage with the user to figure out which document they need. "
        "If they want an unsupported document, explain that we can't generate it, but offer the closest match from the catalog. "
        "Once a document is selected, output its exact 'name' in the document_name field. "
    )
    
    if request.document_name:
        # Load the template to know what fields to extract
        template_files = [d["filename"] for d in catalog if d["name"] == request.document_name]
        if template_files:
            content_parts = []
            for template_file in template_files:
                template_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "templates", template_file)
                if os.path.exists(template_path):
                    with open(template_path, "r", encoding="utf-8") as f:
                        content_parts.append(f.read())
            
            if content_parts:
                template_content = "\n\n".join(content_parts)
                system_instruction += (
                    f"\n\nThe user has selected {request.document_name}. "
                    f"Here is the template:\n\n{template_content}\n\n"
                    "Your goal now is to converse with the user to extract the fields required by this template (usually denoted by [brackets]). "
                    "Ask clarifying questions one or two at a time. Do not overwhelm the user. "
                    "Output the extracted fields as key-value pairs in 'extracted_fields', keeping the keys short and descriptive."
                )

    system_prompt = {
        "role": "system",
        "content": system_instruction
    }
    
    messages = [system_prompt] + [{"role": m.role, "content": m.content} for m in request.messages]
    
    if not os.environ.get("OPENROUTER_API_KEY"):
        return {
            "reply": "API key not set. Please set OPENROUTER_API_KEY in the environment.",
            "document_name": request.document_name,
            "extracted_fields": {}
        }
        
    try:
        # We use litellm with response_format to ensure we get the JSON back
        response = completion(
            model="openrouter/openai/gpt-4o-mini",
            messages=messages,
            response_format=ChatResponseData
        )
        
        content = response.choices[0].message.content
        if isinstance(content, str):
            import json
            data = json.loads(content)
        else:
            # If litellm parses it automatically
            data = content

        # transform extracted_fields list to dict to match expected API response
        if 'extracted_fields' in data and isinstance(data['extracted_fields'], list):
            data['extracted_fields'] = {item['key']: item['value'] for item in data['extracted_fields'] if 'key' in item and 'value' in item}
            
        return data
            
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
