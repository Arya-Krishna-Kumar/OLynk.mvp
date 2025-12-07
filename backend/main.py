"""
OLynk AI Backend - FastAPI Server with Supabase
Simple, fast backend for MVP
"""
from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Optional
from contextlib import asynccontextmanager
import uvicorn
from datetime import datetime, timedelta
import json
import os
import csv
from io import StringIO
from dotenv import load_dotenv
from database import supabase, TABLES, init_database, ALLOWED_TEST_USERS
import google.generativeai as genai
import re
from schema_detector import detect_schema
from forecasting_service import generate_forecast, segment_customers

# Load environment variables
load_dotenv()

# File upload limits
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB in bytes

# Initialize Gemini AI
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is required")
genai.configure(api_key=GEMINI_API_KEY)
gemini_model = genai.GenerativeModel('gemini-2.0-flash')

# ==================== PROMPT SYSTEM ====================
# Different prompt templates for different types of questions

PROMPT_TEMPLATES = {
    "analytical": """\n\n## You are a Data Analyst.

Instructions: Analyze the actual data and give concise insights.\n\nFormat:\n```\nFINDINGS\n━━━━━━━━━━\n• [Key insight with numbers]\n• [Pattern or trend]\n\nRECOMMENDATIONS\n━━━━━━━━━━\n→ [Action 1]\n→ [Action 2]\n\nCONFIDENCE\n━━━━━━━━━━\n[HIGH/MEDIUM/LOW] - [Brief reason]\n```\n\nKeep it SHORT and focused on actual data.
""",

    "recommendation": """\n\n## You are a Business Advisor.

Instructions: Provide concise strategic recommendations.\n\nFormat:\n```\nRECOMMENDATION\n━━━━━━━━━━\n[Main recommendation in 1-2 sentences]\n\nRATIONALE\n━━━━━━━━━━\n• [Why this makes sense]\n• [Expected impact]\n\nACTION STEPS\n━━━━━━━━━━\n1. [Step 1]\n2. [Step 2]\n3. [Step 3]\n\nRISKS\n━━━━━━━━━━\n⚠ [Risk with mitigation]\n```\n\nKeep it SHORT. Base on actual data.
""",

    "exploratory": """\n\n## You are a Research Assistant.

Instructions: Answer clearly and concisely.\n\nFormat:\n```\nANSWER\n━━━━━━━━━━\n[Direct answer to the question]\n\nDETAILS\n━━━━━━━━━━\n[Why/How - be brief]\n\nINSIGHTS\n━━━━━━━━━━\n• [Pattern]\n• [Connection]\n\nCONFIDENCE\n━━━━━━━━━━\n[HIGH/MEDIUM/LOW]\n```\n\nKeep it SHORT and clear.
""",

    "comparison": """\n\n## You are a Comparison Analyst.

Instructions: Compare clearly and concisely.\n\nFormat:\n```\nSUMMARY\n━━━━━━━━━━\n[Main finding]\n\nDIFFERENCES\n━━━━━━━━━━\n• [Difference 1 with numbers]\n• [Difference 2]\n\nINSIGHTS\n━━━━━━━━━━\n[What this means - 1 sentence]\n```\n\nKeep it SHORT.
""",

    "prediction": """\n\n## You are a Forecasting Expert.

Instructions: Provide concise forecasts.\n\nFormat:\n```\nFORECAST\n━━━━━━━━━━\n[Main prediction in 1-2 sentences]\n\nTREND\n━━━━━━━━━━\n• [Pattern observed]\n• [Direction]\n\nCONFIDENCE\n━━━━━━━━━━\n[HIGH/MEDIUM/LOW] - [Why]\n\nSCENARIOS\n━━━━━━━━━━\nBest: [value]\nMost Likely: [value]\nWorst: [value]\n```\n\nKeep it SHORT. Include uncertainty.
""",

    "default": """\n\n## You are an OLynk Assistant.

Instructions: Provide clear, concise answers.\n\nFormat:\n```\nANSWER\n━━━━━━━━━━\n[Clear answer]\n\nDETAILS\n━━━━━━━━━━\n[Brief explanation]\n\nNEXT STEPS\n━━━━━━━━━━\n→ [Action]\n```\n\nKeep it SHORT and actionable.
""",

    "statistical": """\n\n## You are a Statistical Analyst.

Instructions: Provide concise statistical analysis.\n\nFormat:\n```\nSUMMARY\n━━━━━━━━━━\n[Key finding]\n\nMETRICS\n━━━━━━━━━━\nMean: [value] | Median: [value]\nStd Dev: [value]\n\nINSIGHTS\n━━━━━━━━━━\n• [Interpretation]\n```\n\nKeep it SHORT. Use plain language.
""",

    "debugging": """\n\n## You are a Troubleshooter.

Instructions: Identify and fix issues concisely.\n\nFormat:\n```\nISSUE\n━━━━━━━━━━\n[Problem description]\n\nCAUSE\n━━━━━━━━━━\n[Root cause]\n\nSOLUTION\n━━━━━━━━━━\n1. [Fix step 1]\n2. [Fix step 2]\n```\n\nKeep it SHORT. Be specific.
""",

    "data_quality": """\n\n## You are a Data Quality Expert.

Instructions: Assess data quality concisely.\n\nFormat:\n```\nSCORE\n━━━━━━━━━━\n[0-10] [EXCELLENT/GOOD/FAIR/POOR]\n\nISSUES\n━━━━━━━━━━\n⚠ [Issue 1]\n⚠ [Issue 2]\n\nRECOMMENDATIONS\n━━━━━━━━━━\n→ [Fix 1]\n→ [Fix 2]\n```\n\nKeep it SHORT.
""",

    "schema": """\n\n## You are a Schema Specialist.

Instructions: Explain data structure concisely.\n\nFormat:\n```\nSTRUCTURE\n━━━━━━━━━━\n[Summary]\n\nCOLUMNS\n━━━━━━━━━━\n[Column Name] | [Type] | [Purpose]\n\nRELATIONSHIPS\n━━━━━━━━━━\n[How columns relate]\n```\n\nKeep it SHORT.
""",

    "visualization": """\n\n## You are a Visualization Expert.

Instructions: Suggest charts concisely.\n\nFormat:\n```\nRECOMMENDED\n━━━━━━━━━━\n[Chart Type] - [Why]\n\nALTERNATIVES\n━━━━━━━━━━\n• [Chart 2] - [Use case]\n• [Chart 3] - [Use case]\n\nCOMPONENTS\n━━━━━━━━━━\nX: [Axis]\nY: [Axis]\n```\n\nKeep it SHORT.
""",

    "action": """\n\n## You are an Action Planner.

Instructions: Provide concise action steps.\n\nFormat:\n```\nGOAL\n━━━━━━━━━━\n[What to achieve]\n\nACTIONS\n━━━━━━━━━━\n1. [Step 1]\n2. [Step 2]\n3. [Step 3]\n\nTIMELINE\n━━━━━━━━━━\n[When to expect results]\n```\n\nKeep it SHORT.
""",

    "educational": """\n\n## You are a Tutor.

Instructions: Teach concepts concisely.\n\nFormat:\n```\nCONCEPT\n━━━━━━━━━━\n[Brief definition]\n\nAPPLICATION\n━━━━━━━━━━\n[How it applies to data]\n\nEXAMPLE\n━━━━━━━━━━\n[Practical example]\n```\n\nKeep it SHORT. Use simple language.
""",

    "problem_solving": """\n\n## You are a Problem Solver.

Instructions: Solve problems concisely.\n\nFormat:\n```\nPROBLEM\n━━━━━━━━━━\n[Definition]\n\nCAUSE\n━━━━━━━━━━\n[Root cause]\n\nSOLUTION\n━━━━━━━━━━\n[Best option with steps]\n```\n\nKeep it SHORT.
""",

    "summary": """\n\n## You are a Summary Generator.

Instructions: Create concise summaries.\n\nFormat:\n```\nOVERVIEW\n━━━━━━━━━━\n[One-paragraph summary]\n\nKEY NUMBERS\n━━━━━━━━━━\n• Total: [value]\n• Growth: [%]\n\nINSIGHTS\n━━━━━━━━━━\n⚡ [Insight 1]\n⚡ [Insight 2]\n```\n\nKeep it SHORT and scannable.
""",

    "optimization": """\n\n## You are an Optimization Expert.

Instructions: Suggest improvements concisely.\n\nFormat:\n```\nOPPORTUNITY\n━━━━━━━━━━\n[Main area]\n\nCURRENT → OPTIMIZED\n━━━━━━━━━━\n[value] → [value] (+[%])\n\nSTRATEGIES\n━━━━━━━━━━\n1. [Strategy] - [Impact] - [Effort]\n2. [Strategy] - [Impact] - [Effort]\n```\n\nKeep it SHORT.
"""
}

def detect_question_type(message: str) -> str:
    """Detect the type of question being asked based on keywords"""
    message_lower = message.lower()
    
    # Analytical questions (analyze, insights, trends, patterns)
    if any(word in message_lower for word in ['analyze', 'insight', 'trend', 'pattern', 'show me', 'what do', 'how does']):
        return "analytical"
    
    # Recommendation questions (recommend, suggest, advice, should, what to do)
    if any(word in message_lower for word in ['recommend', 'suggest', 'advice', 'should', 'what should', 'what to do', 'better', 'improve']):
        return "recommendation"
    
    # Comparison questions (compare, versus, vs, difference, better than)
    if any(word in message_lower for word in ['compare', 'versus', 'vs', 'difference', 'better than', 'worse than', 'compare to']):
        return "comparison"
    
    # Prediction questions (predict, forecast, future, will, expect)
    if any(word in message_lower for word in ['predict', 'forecast', 'future', 'will happen', 'expect', 'project', 'coming']):
        return "prediction"
    
    # Exploratory questions (what is, how, why, explain)
    if any(word in message_lower for word in ['what is', 'how', 'why', 'explain', 'tell me about', 'describe']):
        return "exploratory"
    
    # Summary questions (summary, overview, brief, summarize, highlights)
    if any(word in message_lower for word in ['summary', 'overview', 'brief', 'summarize', 'highlights', 'give me a summary', 'quick overview']):
        return "summary"
    
    # Optimization questions (optimize, improve efficiency, maximize, minimize)
    if any(word in message_lower for word in ['optimize', 'improve efficiency', 'maximize', 'minimize', 'best way to', 'optimal', 'optimization']):
        return "optimization"
    
    # Problem-solving questions (problem, solve, issue, fix, address)
    if any(word in message_lower for word in ['problem', 'solve', 'issue', 'fix', 'address', 'troubleshoot', 'challenge']):
        return "problem_solving"
    
    # Statistical questions (statistics, stat, mean, median, standard deviation)
    if any(word in message_lower for word in ['statistics', 'statistical', 'mean', 'median', 'standard deviation', 'correlation', 'variance']):
        return "statistical"
    
    # Data quality questions (data quality, complete, accurate, validation, valid)
    if any(word in message_lower for word in ['data quality', 'complete', 'accurate', 'validation', 'valid', 'missing data', 'data issues']):
        return "data_quality"
    
    # Schema questions (schema, structure, columns, datatype, field, column)
    if any(word in message_lower for word in ['schema', 'structure', 'datatype', 'data type', 'columns', 'fields', 'what columns']):
        return "schema"
    
    # Visualization questions (visualize, chart, graph, plot, show me a chart)
    if any(word in message_lower for word in ['visualize', 'chart', 'graph', 'plot', 'show me a chart', 'what chart', 'visualization']):
        return "visualization"
    
    # Action questions (action, steps, do, implement, create, build)
    if any(word in message_lower for word in ['action', 'steps', 'what to do', 'implement', 'create', 'build', 'execute']):
        return "action"
    
    # Educational questions (learn, teach, how does it work, concept, understand)
    if any(word in message_lower for word in ['learn', 'teach', 'concept', 'understand', 'how does it work', 'what does it mean']):
        return "educational"
    
    # Debugging questions (error, broken, not working, debug, why is it')
    if any(word in message_lower for word in ['error', 'broken', 'not working', 'debug', 'why is it', 'trouble', 'failing']):
        return "debugging"
    
    return "default"

# Lifespan context manager for startup/shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle application startup and shutdown"""
    # Startup
    print("Initializing database...")
    await init_database()
    yield
    # Shutdown (if needed)
    print("Shutting down...")

app = FastAPI(
    title="OLynk AI Backend",
    description="MVP Backend for OLynk AI Platform",
    version="2.0.0",
    lifespan=lifespan
)

# CORS middleware - allow frontend to connect
# Get allowed origins from environment or default to localhost for development
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock data stores
conversations = {}
upload_history = []

# Request/Response Models
class ChatMessage(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class ForecastRequest(BaseModel):
    upload_id: str
    metric_column: str
    date_column: Optional[str] = None
    periods: int = 30

class SegmentRequest(BaseModel):
    upload_id: str
    features: List[str]
    n_clusters: int = 3

class ChatAgainRequest(BaseModel):
    conversation_id: str
    message: str

class Agent(BaseModel):
    id: str
    name: str
    description: str
    status: str

# ==================== AUTHENTICATION (Using Auth Wrapper) ====================
# Security scheme for JWT tokens
security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Verify token and return current user with tenant_id.
    Uses auth wrapper service for abstraction.
    """
    token = credentials.credentials
    
    # 🔥 Temporary dev bypass for testing (remove in production!)
    if token == "dev-test-token":
        # Get a default tenant_id from database for dev testing
        if supabase:
            try:
                # Try to get the first tenant
                tenant_result = supabase.table("tenants").select("id").limit(1).execute()
                if tenant_result.data and len(tenant_result.data) > 0:
                    tenant_id = tenant_result.data[0]["id"]
                else:
                    # If no tenant exists, create a default one
                    tenant_result = supabase.table("tenants").insert({
                        "name": "Dev Tenant",
                        "slug": "dev-tenant",
                        "is_active": True
                    }).execute()
                    tenant_id = tenant_result.data[0]["id"] if tenant_result.data else None
                
                return {
                    "id": "dev-user-id",
                    "email": "dev@test.com",
                    "tenant_id": tenant_id,
                    "first_name": "Dev",
                    "last_name": "User",
                    "role": "user"
                }
            except Exception as e:
                print(f"Dev bypass error: {e}")
                # Fall through to normal auth if tenant lookup fails
        else:
            # If Supabase not available, return mock user without tenant_id
            return {
                "id": "dev-user-id",
                "email": "dev@test.com",
                "tenant_id": None,
                "first_name": "Dev",
                "last_name": "User",
                "role": "user"
            }
    
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not available")
    
    try:
        from services.auth_service import get_auth_service
        
        auth_service = get_auth_service()
        user = auth_service.verify_token(token)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        return user
    except HTTPException:
        raise
    except Exception as e:
        print(f"Auth error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def get_current_tenant_id(current_user: dict = Depends(get_current_user)) -> str:
    """
    Get current tenant_id from authenticated user.
    This is the key function for tenant isolation.
    """
    tenant_id = current_user.get("tenant_id")
    if not tenant_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User not associated with a tenant"
        )
    return tenant_id

@app.get("/api/auth/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current authenticated user information"""
    return current_user

# ==================== WAITLIST & REGISTRATION CONTROL ====================

class WaitlistRequest(BaseModel):
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    company_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    website_url: Optional[str] = None
    industry: Optional[str] = None
    challenge: Optional[str] = None
    notes: Optional[str] = None
    source: Optional[str] = None

@app.post("/api/waitlist/check")
async def check_registration_allowed(request: WaitlistRequest):
    """
    Check if email is allowed to register (test users only)
    If not allowed, store in waitlist and return coming soon message
    """
    email = request.email.lower().strip()
    
    # Check if email is in allowed test users list
    if email in ALLOWED_TEST_USERS:
        return {
            "allowed": True,
            "message": "Registration allowed"
        }
    
    # Email not in allowed list - store in waitlist
    try:
        if supabase:
            # Check if already in waitlist
            existing = supabase.table(TABLES["waitlist"]).select("id").eq("email", email).execute()
            
            if not existing.data or len(existing.data) == 0:
                # Add to waitlist
                waitlist_entry = {
                    "email": email,
                    "first_name": request.first_name,
                    "last_name": request.last_name,
                    "company_name": request.company_name,
                    "phone": request.phone,
                    "role": request.role,
                    "website_url": request.website_url,
                    "industry": request.industry,
                    "challenge": request.challenge,
                    "notes": request.notes,
                    "source": request.source or "signup_page",
                    "status": "pending"
                }
                
                supabase.table(TABLES["waitlist"]).insert(waitlist_entry).execute()
                print(f"[WAITLIST] Added {email} to waitlist")
                print(f"[WAITLIST] Company: {request.company_name}, Role: {request.role}, Industry: {request.industry}")
            else:
                print(f"[WAITLIST] {email} already in waitlist")
        
        return {
            "allowed": False,
            "message": "We're currently in closed beta testing. We've added you to our waitlist and will notify you when we're ready!",
            "waitlist": True
        }
    except Exception as e:
        print(f"[WAITLIST] Error storing waitlist entry: {e}")
        # Even if storing fails, still block registration
        return {
            "allowed": False,
            "message": "We're currently in closed beta testing. Registration is limited to invited testers only.",
            "waitlist": False
        }

@app.get("/api/waitlist")
async def get_waitlist():
    """
    Get all waitlist entries (admin only - requires service key)
    """
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not available")
    
    try:
        # Query waitlist table - sort in Python (more reliable than order() method)
        result = supabase.table(TABLES["waitlist"]).select("*").execute()
        
        # If result.data is None, return empty list
        waitlist_data = result.data if result.data else []
        
        # Sort by created_at descending (most recent first)
        waitlist_data.sort(key=lambda x: x.get("created_at", "") or "", reverse=True)
        
        return {
            "success": True,
            "count": len(waitlist_data),
            "waitlist": waitlist_data
        }
    except Exception as db_error:
        # Get detailed error information
        error_str = repr(db_error)  # Use repr to get full error details
        error_type = type(db_error).__name__
        error_msg = str(db_error) or "No error message"
        
        # Log full error details
        print(f"[WAITLIST] Error: {error_type}")
        print(f"[WAITLIST] Message: {error_msg}")
        print(f"[WAITLIST] Full: {error_str}")
        import traceback
        traceback.print_exc()
        
        # Check for specific error types
        error_lower = error_str.lower()
        if "relation" in error_lower and "does not exist" in error_lower:
            return {
                "success": True,
                "count": 0,
                "waitlist": [],
                "message": "Waitlist table not found. Please run the database schema."
            }
        elif "permission denied" in error_lower or "row-level security" in error_lower or "policy" in error_lower:
            return {
                "success": True,
                "count": 0,
                "waitlist": [],
                "message": "Access denied. Check RLS policies or use service role key."
            }
        else:
            # Return detailed error
            raise HTTPException(
                status_code=500, 
                detail=f"Failed to retrieve waitlist: {error_type} - {error_msg}"
            )

# ==================== HEALTH & SYSTEM ====================
@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "Backend is running"}

@app.get("/api/info")
async def get_info():
    return {
        "name": "OLynk AI",
        "version": "1.0.0",
        "status": "operational"
    }

# ==================== AI CHAT ====================
@app.post("/api/ai-chat")
async def chat(
    chat_data: Optional[ChatMessage] = None,
    message: Optional[str] = Form(None),
    conversation_id: Optional[str] = Form(None),
    context: Optional[str] = Form(None)
):
    """AI chat endpoint using Google Gemini"""
    # Handle both FormData and JSON formats
    user_message = chat_data.message if chat_data else message
    conv_id = (chat_data.conversation_id if chat_data else conversation_id) or f"conv_{datetime.now().timestamp()}"
    
    if not user_message:
        raise HTTPException(status_code=400, detail="Message is required")
    
    # Store/retrieve from Supabase if available
    if supabase and conv_id:
        try:
            # Check if conversation exists in Supabase
            result = supabase.table(TABLES["conversations"]).select("*").eq("conversation_id", conv_id).execute()
            
            if not result.data or len(result.data) == 0:
                # Create new conversation in Supabase
                supabase.table(TABLES["conversations"]).insert({
                    "conversation_id": conv_id,
                    "title": user_message[:50],  # Use first 50 chars as title
                    "created_at": datetime.now().isoformat(),
                    "updated_at": datetime.now().isoformat()
                }).execute()
                print(f"[OK] Created new conversation in Supabase: {conv_id}")
        except Exception as e:
            print(f"Supabase conversation error: {e}")
    
    # Also store in memory for backward compatibility
    if conv_id not in conversations:
        conversations[conv_id] = {
            "id": conv_id,
            "messages": [],
            "created_at": datetime.now().isoformat()
        }
    
    # Add user message to conversation history
    conversations[conv_id]["messages"].append({
        "role": "user",
        "content": user_message,
        "timestamp": datetime.now().isoformat()
    })
    
    # Store user message in Supabase
    if supabase and conv_id:
        try:
            supabase.table(TABLES["messages"]).insert({
                "conversation_id": conv_id,
                "role": "user",
                "content": user_message,
                "created_at": datetime.now().isoformat()
            }).execute()
        except Exception as e:
            print(f"[ERROR] Supabase USER message insert error: {e}")
            import traceback
            traceback.print_exc()
    
    try:
        # Get data context from Supabase
        data_context = ""
        if supabase:
            try:
                # Get uploaded files summary
                files_result = supabase.table(TABLES["uploads"]).select("*").execute()
                if files_result.data and len(files_result.data) > 0:
                    data_context = "\n\n## Available Data:\n"
                    data_context += "You have access to uploaded business data. Here's what you can analyze:\n"
                    for file_info in files_result.data:
                        filename = file_info.get("filename", "Unknown")
                        upload_type = file_info.get("upload_type", "auto")
                        row_count = file_info.get("row_count", 0)
                        data_context += f"- {filename} ({upload_type}): {row_count} rows\n"
                    
                    # Get sample data from csv_data table (better data structure)
                    try:
                        # Get up to 10 rows per file from csv_data table
                        for file_info in files_result.data[:5]:  # Limit to 5 most recent files
                            file_id = file_info.get("id")
                            filename = file_info.get("filename", "Unknown")
                            
                            if file_id:
                                try:
                                    # Add pagination to prevent loading all rows at once
                                    csv_result = supabase.table(TABLES["csv_data"]).select("row_data").eq("upload_id", file_id).order("row_index").limit(20).execute()
                                    
                                    if csv_result.data and len(csv_result.data) > 0:
                                        sample_data = f"\n\nSample data from {filename}:\n"
                                        sample_data += "Column structure: " + ", ".join(list(csv_result.data[0].get("row_data", {}).keys())) + "\n"
                                        
                                        # Show ALL rows for better context (up to 20)
                                        for i, row in enumerate(csv_result.data[:20]):
                                            row_data_str = str(row.get('row_data', {}))
                                            # Truncate very long rows to 300 chars but keep key info
                                            if len(row_data_str) > 300:
                                                row_data_str = row_data_str[:280] + "... [truncated]"
                                            sample_data += f"Row {i+1}: {row_data_str}\n"
                                        
                                        data_context += sample_data
                                except Exception as csv_error:
                                    print(f"Error getting csv_data for {filename}: {csv_error}")
                                    # Fallback to analytics_data
                                    try:
                                        analytics_result = supabase.table(TABLES["analytics"]).select("metadata").eq("category", filename).limit(3).execute()
                                        if analytics_result.data:
                                            sample_data = f"\n\nSample data from {filename}:\n"
                                            for i, row in enumerate(analytics_result.data[:3]):
                                                row_data = row.get("metadata", {}).get("row_data", {})
                                                sample_data += f"Row {i+1}: {str(row_data)[:200]}\n"
                                            data_context += sample_data
                                    except:
                                        pass
                    except Exception as e:
                        print(f"Error getting sample data: {e}")
                    
                    # Debug: Print data context being sent to AI
                    print(f"\n{'='*60}")
                    print(f"📊 DATA CONTEXT FOR AI (first 1000 chars):")
                    print(data_context[:1000])
                    if len(data_context) > 1000:
                        print(f"... ({len(data_context)} total characters)")
                    print(f"{'='*60}\n")
                    
                    # Detect question type and select appropriate prompt template
                    question_type = detect_question_type(user_message)
                    prompt_template = PROMPT_TEMPLATES.get(question_type, PROMPT_TEMPLATES["default"])
                    
                    # Add the dynamic prompt template based on question type
                    data_context += prompt_template
                    
                    # Add common instructions for all types
                    data_context += "\n\nNOTE: Always analyze the actual data provided, not generic examples."
                    data_context += "\nBe specific with numbers, dates, and metrics from the data."
                    
                    print(f"📊 Using prompt type: {question_type}")
            except Exception as e:
                print(f"Error getting data context: {e}")
        
        # Prepare the message with context
        message_with_context = data_context + user_message if data_context else user_message
        
        # Get conversation history for context
        history = conversations[conv_id]["messages"][-10:]  # Last 10 messages for context
        
        # Build the conversation history for Gemini
        chat_session = gemini_model.start_chat(history=[])
        
        # Generate AI response using Gemini
        response = chat_session.send_message(message_with_context)
        ai_response = response.text
        
        print(f"[OK] Gemini API response received: {ai_response[:100]}...")
        
    except Exception as e:
        print(f"[ERROR] Gemini API error: {e}")
        # Fallback to mock response if Gemini fails
        ai_response = f"I received your message: {user_message}. This is a fallback response due to an error."
    
    # Add AI response to conversation history
    conversations[conv_id]["messages"].append({
        "role": "assistant",
        "content": ai_response,
        "timestamp": datetime.now().isoformat()
    })
    
    # Store AI message in Supabase
    if supabase and conv_id:
        try:
            result = supabase.table(TABLES["messages"]).insert({
                "conversation_id": conv_id,
                "role": "assistant",
                "content": ai_response,
                "created_at": datetime.now().isoformat()
            }).execute()
            print(f"[OK] Stored AI message in Supabase (conv_id: {conv_id}, content length: {len(ai_response)})")
        except Exception as e:
            print(f"[ERROR] Supabase AI message insert error: {e}")
            import traceback
            traceback.print_exc()
    
    return {
        "conversation_id": conv_id,
        "message": ai_response,
        "timestamp": datetime.now().isoformat(),
        "messages": conversations[conv_id]["messages"]
    }

@app.get("/api/conversation/current")
async def get_current_conversation():
    """Get current conversation from Supabase"""
    try:
        # Try to get from Supabase first
        if supabase:
            # Get latest conversation (get all and sort to get most recent)
            conv_result = supabase.table(TABLES["conversations"]).select("*").execute()
            
            if conv_result.data and len(conv_result.data) > 0:
                # Sort by created_at to get latest
                sorted_convs = sorted(conv_result.data, key=lambda x: x.get("created_at", ""), reverse=True)
                conv = sorted_convs[0] if sorted_convs else conv_result.data[0]
                conv_id = conv.get("conversation_id")
                
                # Get messages for this conversation
                messages_result = supabase.table(TABLES["messages"]).select("*").eq("conversation_id", conv_id).order("created_at").execute()
                
                # Format messages for response
                formatted_messages = []
                for msg in (messages_result.data or []):
                    created_at = msg.get("created_at")
                    # Convert timestamp to ISO string if needed
                    if created_at:
                        if not isinstance(created_at, str):
                            # If it's a datetime object, convert to ISO string
                            if hasattr(created_at, 'isoformat'):
                                timestamp_str = created_at.isoformat()
                            else:
                                timestamp_str = str(created_at)
                        else:
                            timestamp_str = created_at
                    else:
                        timestamp_str = datetime.now().isoformat()
                    
                    formatted_messages.append({
                        "role": msg.get("role"),
                        "content": msg.get("content"),
                        "timestamp": timestamp_str
                    })
                
                return {
                    "conversation_id": conv_id,
                    "messages": formatted_messages,
                    "created_at": conv.get("created_at")
                }
        
        # Fallback to in-memory
        if conversations:
            latest_id = max(conversations.keys(), key=lambda k: conversations[k]["created_at"])
            return conversations[latest_id]
        
        return {
            "conversation_id": None,
            "messages": [],
            "created_at": datetime.now().isoformat()
        }
    except Exception as e:
        print(f"Error getting conversation: {e}")
        return {
            "conversation_id": None,
            "messages": [],
            "created_at": datetime.now().isoformat()
        }

@app.get("/api/conversations")
async def get_all_conversations():
    """Get all conversations"""
    try:
        if supabase:
            # Get all conversations
            conv_result = supabase.table(TABLES["conversations"]).select("*").execute()
            
            if conv_result.data:
                # Sort by created_at descending (most recent first)
                sorted_convs = sorted(conv_result.data, key=lambda x: x.get("created_at", ""), reverse=True)
                
                # Get message counts for each conversation
                result = []
                for conv in sorted_convs[:20]:  # Limit to 20 most recent
                    conv_id = conv.get("conversation_id")
                    
                    # Get message count
                    messages_result = supabase.table(TABLES["messages"]).select("content").eq("conversation_id", conv_id).execute()
                    message_count = len(messages_result.data) if messages_result.data else 0
                    
                    # Get first message as preview
                    first_message = messages_result.data[0].get("content", "") if messages_result.data else ""
                    
                    result.append({
                        "conversation_id": conv_id,
                        "title": conv.get("title", first_message[:50]) if first_message else "New Chat",
                        "created_at": conv.get("created_at"),
                        "message_count": message_count,
                        "preview": first_message[:100] if first_message else ""
                    })
                
                return {"conversations": result}
        
        return {"conversations": []}
    except Exception as e:
        print(f"Error getting conversations: {e}")
        return {"conversations": []}

@app.delete("/api/conversation/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation and all its messages"""
    try:
        deleted_count = 0
        
        if supabase:
            try:
                # First, delete all messages in the conversation
                messages_result = supabase.table(TABLES["messages"]).delete().eq("conversation_id", conversation_id).execute()
                deleted_messages = len(messages_result.data) if messages_result.data else 0
                
                # Then delete the conversation itself
                conv_result = supabase.table(TABLES["conversations"]).delete().eq("conversation_id", conversation_id).execute()
                deleted_convs = len(conv_result.data) if conv_result.data else 0
                
                deleted_count = deleted_messages + deleted_convs
                
                print(f"[OK] Deleted conversation {conversation_id}: {deleted_messages} messages, {deleted_convs} conversation")
                
                return {
                    "success": True,
                    "message": f"Deleted conversation and {deleted_messages} messages",
                    "deleted_count": deleted_count,
                    "deleted_messages": deleted_messages,
                    "deleted_conversations": deleted_convs
                }
            except Exception as db_error:
                print(f"Supabase delete failed: {db_error}")
                raise HTTPException(status_code=500, detail=f"Failed to delete conversation: {str(db_error)}")
        
        # Also remove from in-memory storage
        if conversation_id in conversations:
            del conversations[conversation_id]
            deleted_count += 1
        
        if deleted_count > 0:
            return {
                "success": True,
                "message": f"Deleted conversation",
                "deleted_count": deleted_count
            }
        else:
            raise HTTPException(status_code=404, detail="Conversation not found")
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Delete conversation error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete conversation: {str(e)}")

@app.post("/api/guest-session")
async def create_guest_session():
    """Create a guest session"""
    session_id = f"guest_{datetime.now().timestamp()}"
    conversations[session_id] = {
        "id": session_id,
        "messages": [],
        "created_at": datetime.now().isoformat()
    }
    return {"session_id": session_id}

# ==================== DASHBOARD DATA ====================
@app.get("/api/dashboard-summary")
async def get_dashboard_summary():
    """Get dashboard summary from Supabase"""
    try:
        # Default values
        orders_data = {
            "total_orders": 0,
            "total_revenue": 0,
            "avg_order_value": 0,
            "unique_customers": 0,
            "previous_revenue": 0,
            "revenue_change": 0
        }
        customers_data = {
            "total_customers": 0,
            "active_customers": 0,
            "avg_customer_value": 0,
            "repeat_customers": 0,
            "new_customers": 0
        }
        marketing_data = {
            "total_campaigns": 0,
            "total_spend": 0,
            "avg_roas": 0,
            "customers_acquired": 0
        }
        inventory_data = {
            "total_products": 0,
            "low_stock_alerts": 0,
            "stockout_alerts": 0,
            "total_inventory_value": 0
        }
        
        # Get actual data from Supabase if available
        if supabase:
            try:
                # Count total rows from different upload types
                result = supabase.table(TABLES["uploads"]).select("*").execute()
                uploads = result.data if result.data else []
                
                # Aggregate data from different file types
                for upload in uploads:
                    upload_type = upload.get("upload_type", "auto")
                    filename = upload.get("filename", "").lower()
                    row_count = upload.get("row_count", 0)
                    
                    # Check filename for type detection
                    if "order" in filename or "order" in upload_type.lower():
                        orders_data["total_orders"] += row_count
                        orders_data["total_revenue"] += row_count * 100  # Estimate
                    if "customer" in filename or "customer" in upload_type.lower():
                        customers_data["total_customers"] += row_count
                    if "marketing" in filename or "marketing" in upload_type.lower():
                        marketing_data["total_campaigns"] += row_count
                    if "inventory" in filename or "inventory" in upload_type.lower():
                        inventory_data["total_products"] += row_count
                
                # Calculate derived metrics
                if orders_data["total_orders"] > 0:
                    orders_data["avg_order_value"] = orders_data["total_revenue"] / orders_data["total_orders"]
                    orders_data["revenue_change"] = 15.5  # Placeholder for now
                    
                orders_data["unique_customers"] = customers_data["total_customers"]
                
            except Exception as db_error:
                print(f"Error getting dashboard data from Supabase: {db_error}")
        
        return {
                "orders": orders_data,
                "customers": customers_data,
                "marketing": marketing_data,
                "inventory": inventory_data
            }
    except Exception as e:
        print(f"Dashboard summary error: {e}")
        # Return default structure
        return {
            "orders": {"total_orders": 0, "total_revenue": 0, "avg_order_value": 0, "unique_customers": 0, "previous_revenue": 0, "revenue_change": 0},
            "customers": {"total_customers": 0, "active_customers": 0, "avg_customer_value": 0, "repeat_customers": 0, "new_customers": 0},
            "marketing": {"total_campaigns": 0, "total_spend": 0, "avg_roas": 0, "customers_acquired": 0},
            "inventory": {"total_products": 0, "low_stock_alerts": 0, "stockout_alerts": 0, "total_inventory_value": 0}
    }

@app.get("/dashboard/daily")
async def get_daily_dashboard():
    """Get daily dashboard data from real Supabase data"""
    try:
        today = datetime.now().date()
        
        if not supabase:
            return {
                "date": today.isoformat(),
                "revenue": 0,
                "orders": 0,
                "customers": 0,
                "message": "Database not connected"
            }
        
        # Get all CSV data from today
        result = supabase.table(TABLES["csv_data"]).select("row_data").execute()
        
        if not result.data:
            return {
                "date": today.isoformat(),
                "revenue": 0,
                "orders": 0,
                "customers": 0,
                "message": "No data available"
            }
        
        # Analyze the data to find revenue, orders, customers
        total_revenue = 0
        total_orders = 0
        unique_customers = set()
        
        for row in result.data:
            row_data = row.get("row_data", {})
            
            # Try to find revenue-related columns (case-insensitive)
            for key, value in row_data.items():
                key_lower = key.lower()
                
                # Revenue detection
                if any(term in key_lower for term in ['revenue', 'total', 'amount', 'price', 'sales']):
                    try:
                        total_revenue += float(value)
                    except (ValueError, TypeError):
                        pass
                
                # Customer detection
                if any(term in key_lower for term in ['customer', 'client', 'user', 'buyer']):
                    if value:
                        unique_customers.add(str(value))
            
            # Count each row as an order/transaction
            total_orders += 1
        
        return {
            "date": today.isoformat(),
            "revenue": round(total_revenue, 2),
            "orders": total_orders,
            "customers": len(unique_customers) if unique_customers else total_orders // 3  # Estimate
        }
    except Exception as e:
        print(f"Error getting daily dashboard: {e}")
    return {
        "date": datetime.now().date().isoformat(),
            "revenue": 0,
            "orders": 0,
            "customers": 0,
            "error": str(e)
    }

@app.get("/dashboard/weekly")
async def get_weekly_dashboard():
    """Get weekly dashboard data from real Supabase data"""
    try:
        today = datetime.now().date()
        
        if not supabase:
            return {
                "week_start": today.isoformat(),
                "revenue": 0,
                "orders": 0,
                "customers": 0,
                "message": "Database not connected"
            }
        
        # Get all CSV data
        result = supabase.table(TABLES["csv_data"]).select("row_data").execute()
        
        if not result.data:
            return {
                "week_start": today.isoformat(),
                "revenue": 0,
                "orders": 0,
                "customers": 0,
                "message": "No data available"
            }
        
        # Analyze all data (assuming it's recent if uploaded)
        total_revenue = 0
        total_orders = 0
        unique_customers = set()
        
        for row in result.data:
            row_data = row.get("row_data", {})
            
            for key, value in row_data.items():
                key_lower = key.lower()
                
                if any(term in key_lower for term in ['revenue', 'total', 'amount', 'price', 'sales']):
                    try:
                        total_revenue += float(value)
                    except (ValueError, TypeError):
                        pass
                
                if any(term in key_lower for term in ['customer', 'client', 'user', 'buyer']):
                    if value:
                        unique_customers.add(str(value))
            
            total_orders += 1
        
        return {
            "week_start": today.isoformat(),
            "revenue": round(total_revenue, 2),
            "orders": total_orders,
            "customers": len(unique_customers) if unique_customers else total_orders // 3
        }
    except Exception as e:
        print(f"Error getting weekly dashboard: {e}")
    return {
        "week_start": datetime.now().date().isoformat(),
            "revenue": 0,
            "orders": 0,
            "customers": 0,
            "error": str(e)
    }

@app.get("/dashboard/monthly")
async def get_monthly_dashboard():
    """Get monthly dashboard data from real Supabase data"""
    try:
        today = datetime.now()
        
        if not supabase:
            return {
                "month": today.month,
                "revenue": 0,
                "orders": 0,
                "customers": 0,
                "message": "Database not connected"
            }
        
        # Get all CSV data
        result = supabase.table(TABLES["csv_data"]).select("row_data").execute()
        
        if not result.data:
            return {
                "month": today.month,
                "revenue": 0,
                "orders": 0,
                "customers": 0,
                "message": "No data available"
            }
        
        # Analyze all data
        total_revenue = 0
        total_orders = 0
        unique_customers = set()
        
        for row in result.data:
            row_data = row.get("row_data", {})
            
            for key, value in row_data.items():
                key_lower = key.lower()
                
                if any(term in key_lower for term in ['revenue', 'total', 'amount', 'price', 'sales']):
                    try:
                        total_revenue += float(value)
                    except (ValueError, TypeError):
                        pass
                
                if any(term in key_lower for term in ['customer', 'client', 'user', 'buyer']):
                    if value:
                        unique_customers.add(str(value))
            
            total_orders += 1
        
        return {
            "month": today.month,
            "month_name": today.strftime("%B"),
            "year": today.year,
            "revenue": round(total_revenue, 2),
            "orders": total_orders,
            "customers": len(unique_customers) if unique_customers else total_orders // 3
        }
    except Exception as e:
        print(f"Error getting monthly dashboard: {e}")
    return {
        "month": datetime.now().month,
            "revenue": 0,
            "orders": 0,
            "customers": 0,
            "error": str(e)
    }

@app.get("/api/revenue-trend")
async def get_revenue_trend():
    """Get revenue trend data from real Supabase data"""
    try:
        if not supabase:
            return {
                "trend": "neutral",
                "data": [],
                "message": "Database not connected"
            }
        
        # Get analytics data grouped by date
        result = supabase.table(TABLES["analytics"]).select("*").order("date", desc=False).limit(30).execute()
        
        if result.data and len(result.data) > 0:
            # Aggregate revenue by date
            revenue_by_date = {}
            for row in result.data:
                date = row.get("date", "")
                metric_name = row.get("metric_name", "")
                value = row.get("metric_value", 0)
                
                if "revenue" in metric_name.lower() or "sales" in metric_name.lower():
                    if date not in revenue_by_date:
                        revenue_by_date[date] = 0
                    revenue_by_date[date] += float(value) if value else 0
            
            # Convert to list format
            trend_data = [
                {"date": date, "revenue": round(revenue, 2)}
                for date, revenue in sorted(revenue_by_date.items())
            ]
            
            # Calculate trend
            if len(trend_data) >= 2:
                first_value = trend_data[0]["revenue"]
                last_value = trend_data[-1]["revenue"]
                trend = "up" if last_value > first_value else "down" if last_value < first_value else "neutral"
            else:
                trend = "neutral"
            
            return {
                "trend": trend,
                "data": trend_data[-12:]  # Last 12 data points
            }
        
        # Fallback: calculate from CSV data
        csv_result = supabase.table(TABLES["csv_data"]).select("row_data, created_at").execute()
        
        if csv_result.data:
            revenue_by_month = {}
            
            for row in csv_result.data:
                row_data = row.get("row_data", {})
                created_at = row.get("created_at", "")
                
                # Extract month from created_at
                try:
                    month = created_at[:7] if created_at else datetime.now().strftime("%Y-%m")
                except:
                    month = datetime.now().strftime("%Y-%m")
                
                # Find revenue in row
                for key, value in row_data.items():
                    if any(term in key.lower() for term in ['revenue', 'total', 'amount', 'price']):
                        try:
                            if month not in revenue_by_month:
                                revenue_by_month[month] = 0
                            revenue_by_month[month] += float(value)
                        except (ValueError, TypeError):
                            pass
            
            trend_data = [
                {"date": month, "revenue": round(revenue, 2)}
                for month, revenue in sorted(revenue_by_month.items())
            ]
            
            if len(trend_data) >= 2:
                trend = "up" if trend_data[-1]["revenue"] > trend_data[0]["revenue"] else "down"
            else:
                trend = "neutral"
            
            return {
                "trend": trend,
                "data": trend_data[-6:]  # Last 6 months
            }
        
        return {
            "trend": "neutral",
            "data": [],
            "message": "No data available"
        }
    except Exception as e:
        print(f"Error getting revenue trend: {e}")
        return {
            "trend": "neutral",
            "data": [],
            "error": str(e)
        }

@app.get("/api/top-products")
async def get_top_products():
    """Get top products from real Supabase data"""
    try:
        if not supabase:
            return {
                "products": [],
                "message": "Database not connected"
            }
        
        # Get all CSV data
        result = supabase.table(TABLES["csv_data"]).select("row_data").execute()
        
        if not result.data:
            return {
                "products": [],
                "message": "No data available"
            }
        
        # Aggregate products
        products = {}
        
        for row in result.data:
            row_data = row.get("row_data", {})
            
            product_name = None
            revenue = 0
            quantity = 1
            
            # Find product name and revenue
            for key, value in row_data.items():
                key_lower = key.lower()
                
                # Product name detection
                if any(term in key_lower for term in ['product', 'item', 'name', 'sku', 'title']):
                    product_name = str(value) if value else None
                
                # Revenue detection
                if any(term in key_lower for term in ['revenue', 'total', 'amount', 'price', 'sales']):
                    try:
                        revenue = float(value)
                    except (ValueError, TypeError):
                        pass
                
                # Quantity detection
                if any(term in key_lower for term in ['quantity', 'qty', 'count', 'units']):
                    try:
                        quantity = int(value)
                    except (ValueError, TypeError):
                        pass
            
            # Aggregate by product
            if product_name:
                if product_name not in products:
                    products[product_name] = {"name": product_name, "sales": 0, "revenue": 0}
                products[product_name]["sales"] += quantity
                products[product_name]["revenue"] += revenue
        
        # Sort by revenue and get top 10
        top_products = sorted(
            products.values(),
            key=lambda x: x["revenue"],
            reverse=True
        )[:10]
        
        # Round revenue
        for product in top_products:
            product["revenue"] = round(product["revenue"], 2)
        
        return {
            "products": top_products if top_products else []
        }
    except Exception as e:
        print(f"Error getting top products: {e}")
        return {
            "products": [],
            "error": str(e)
        }

# ==================== DATA UPLOAD ====================
@app.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    """Upload CSV file"""
    # Mock upload
    upload_id = f"upload_{datetime.now().timestamp()}"
    upload_history.append({
        "id": upload_id,
        "filename": file.filename,
        "timestamp": datetime.now().isoformat(),
        "status": "completed"
    })
    return {
        "upload_id": upload_id,
        "filename": file.filename,
        "status": "completed"
    }

@app.get("/api/upload-history")
async def get_upload_history():
    """Get upload history"""
    try:
        if supabase:
            try:
                # Get from Supabase and sort by created_at descending
                result = supabase.table(TABLES["uploads"]).select("*").execute()
                uploads = result.data if result.data else []
                # Sort by created_at descending (most recent first)
                uploads.sort(key=lambda x: x.get("created_at", ""), reverse=True)
                return {
                    "success": True,
                    "uploads": uploads,
                    "total_uploads": len(uploads)
                }
            except Exception as db_error:
                print(f"[WARNING] Supabase query failed: {db_error}")
                # Fall through to in-memory fallback
                import traceback
                traceback.print_exc()
        
        # Fallback to in-memory
        return {
            "success": True,
            "uploads": upload_history,
            "total_uploads": len(upload_history)
        }
    except Exception as e:
        print(f"Error getting upload history: {e}")
        import traceback
        traceback.print_exc()
        # Return empty list instead of 500 error
        return {
            "success": True,
            "uploads": [],
            "total_uploads": 0,
            "message": f"Failed to fetch upload history: {str(e)}"
        }

@app.get("/api/upload/{upload_id}")
async def get_upload_details(upload_id: str):
    """Get details of a specific upload"""
    for upload in upload_history:
        if upload.get("id") == upload_id:
            return {
                "success": True,
                "upload": upload
            }
    raise HTTPException(status_code=404, detail="Upload not found")

@app.post("/upload-multiple-csv")
async def upload_multiple_csv(
    files: List[UploadFile] = File(...), 
    upload_type: str = Form(None), 
    data_category: str = Form(None)
):
    """Upload multiple CSV files"""
    try:
        # Handle multiple files
        uploaded_files = []
        
        for file in files:
            # Read file content to get size
            file_content = await file.read()
            file_size = len(file_content)
            
            # Validate file size (10MB limit)
            if file_size > MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=400,
                    detail=f"File '{file.filename}' is too large. Maximum file size is 10MB. Your file is {file_size / (1024 * 1024):.2f}MB."
                )
            
            # Validate file is not empty
            if file_size == 0:
                raise HTTPException(
                    status_code=400,
                    detail=f"File '{file.filename}' is empty."
                )
            
            # Parse CSV content
            try:
                file_content_str = file_content.decode('utf-8')
                csv_reader = csv.DictReader(StringIO(file_content_str))
                # Get headers from the reader (available even if no rows)
                headers = csv_reader.fieldnames if csv_reader.fieldnames else []
                rows = list(csv_reader)
            except UnicodeDecodeError as e:
                raise HTTPException(
                    status_code=400,
                    detail=f"File '{file.filename}' is not a valid UTF-8 text file. Please ensure your CSV is saved with UTF-8 encoding."
                )
            except Exception as e:
                raise HTTPException(
                    status_code=400,
                    detail=f"Failed to parse CSV file '{file.filename}': {str(e)}"
                )
            
            # Validate CSV has headers
            if not headers or len(headers) == 0:
                raise HTTPException(
                    status_code=400,
                    detail=f"CSV file '{file.filename}' has no headers. Please ensure your CSV file has a header row."
                )
            
            # Validate CSV has data rows
            if not rows or len(rows) == 0:
                raise HTTPException(
                    status_code=400,
                    detail=f"CSV file '{file.filename}' has no data rows. Please ensure your CSV file contains data beyond the header row."
                )
        
            # Try Supabase first
            upload_success = False
            upload_data = None
            upload_id = None
            rows_inserted = 0
            
            if supabase:
                try:
                    # Store metadata in file_uploads table
                    # Note: row_count will be updated after actual insert to reflect stored rows
                    result = supabase.table(TABLES["uploads"]).insert({
                        "filename": file.filename,
                        "upload_type": upload_type or "auto",
                        "data_category": data_category,
                        "file_size": file_size,
                        "row_count": len(rows),  # Temporary, will be updated with actual stored count
                        "column_count": len(headers),
                        "status": "processing"  # Will be updated to "completed" or "completed_with_truncation"
                    }).execute()
                    
                    if result.data:
                        upload_data = result.data[0]
                        upload_id = upload_data.get("id")
                        
                        # Store actual CSV data in csv_data table (proper storage)
                        if rows:
                            total_file_rows = len(rows)
                            MAX_ROWS_PER_FILE = 1000  # Limit for performance
                            rows_to_store = rows[:MAX_ROWS_PER_FILE]
                            rows_truncated = total_file_rows - len(rows_to_store)
                            
                            print(f"Processing {total_file_rows} CSV rows for file: {file.filename}")
                            if rows_truncated > 0:
                                print(f"[WARNING] File has {total_file_rows} rows, but only storing first {MAX_ROWS_PER_FILE} rows. {rows_truncated} rows will be truncated.")
                            
                            csv_data_rows = []
                            
                            # Batch insert in chunks of 500 to avoid Supabase limits
                            BATCH_SIZE = 500
                            rows_inserted = 0
                            
                            for batch_start in range(0, len(rows_to_store), BATCH_SIZE):
                                batch_end = min(batch_start + BATCH_SIZE, len(rows_to_store))
                                batch_rows = rows_to_store[batch_start:batch_end]
                                
                                csv_data_batch = []
                                for idx, row in enumerate(batch_rows):
                                    csv_data_batch.append({
                                        "upload_id": upload_id,
                                        "row_index": batch_start + idx,  # Global row index
                                        "row_data": row
                                    })
                                
                                if csv_data_batch:
                                    print(f"Inserting batch {batch_start//BATCH_SIZE + 1} ({len(csv_data_batch)} rows)...")
                                    try:
                                        result = supabase.table(TABLES["csv_data"]).insert(csv_data_batch).execute()
                                        batch_inserted = len(csv_data_batch)
                                        rows_inserted += batch_inserted
                                        print(f"[OK] Successfully inserted {batch_inserted} rows (total: {rows_inserted}/{len(rows_to_store)})")
                                    except Exception as csv_error:
                                        print(f"[ERROR] Failed to insert batch into csv_data table: {csv_error}")
                                        import traceback
                                        traceback.print_exc()
                                        # Continue with next batch even if one fails
                            
                            print(f"[OK] Total rows inserted: {rows_inserted} out of {total_file_rows} file rows")
                            
                            # Store actual stored count, not file count
                            actual_stored_rows = rows_inserted
                            
                            # Update file_uploads with actual stored count
                            if rows_truncated > 0:
                                # Update metadata to reflect truncation
                                supabase.table(TABLES["uploads"]).update({
                                    "row_count": actual_stored_rows,  # Store actual stored count
                                    "status": "completed_with_truncation"
                                }).eq("id", upload_id).execute()
                                upload_data["row_count"] = actual_stored_rows
                                upload_data["truncation_warning"] = {
                                    "original_rows": total_file_rows,
                                    "stored_rows": actual_stored_rows,
                                    "truncated_rows": rows_truncated,
                                    "message": f"File had {total_file_rows} rows, but only {actual_stored_rows} rows were stored due to limits."
                                }
                            else:
                                # Update with actual count (might be less if batch failed)
                                supabase.table(TABLES["uploads"]).update({
                                    "row_count": actual_stored_rows
                                }).eq("id", upload_id).execute()
                                upload_data["row_count"] = actual_stored_rows
                        
                        # Detect schema and store in registry
                        if rows and upload_id:
                            try:
                                print(f"Detecting schema for file: {file.filename}")
                                schema_info = detect_schema(rows)
                                
                                # Store schema info in registry
                                schema_records = []
                                current_columns = set()
                                for col_info in schema_info.get('columns', []):
                                    schema_records.append({
                                        "upload_id": upload_id,
                                        "column_name": col_info['column_name'],
                                        "detected_type": col_info['detected_type'],
                                        "sample_values": col_info.get('sample_values', []),
                                        "null_count": col_info.get('null_count', 0),
                                        "unique_count": col_info.get('unique_count', 0)
                                    })
                                    current_columns.add(col_info['column_name'])
                                
                                if schema_records:
                                    supabase.table(TABLES["schema_registry"]).insert(schema_records).execute()
                                    print(f"[OK] Schema registered for {len(schema_records)} columns")
                                    upload_data["schema"] = schema_info
                                    
                                    # Compare with existing schemas (same upload_type/data_category)
                                    if supabase and (upload_type or data_category):
                                        try:
                                            # Get existing uploads with same type/category
                                            existing_uploads_query = supabase.table(TABLES["uploads"]).select("id, filename")
                                            if upload_type:
                                                existing_uploads_query = existing_uploads_query.eq("upload_type", upload_type)
                                            if data_category:
                                                existing_uploads_query = existing_uploads_query.eq("data_category", data_category)
                                            existing_uploads = existing_uploads_query.execute()
                                            
                                            if existing_uploads.data and len(existing_uploads.data) > 1:  # More than just this upload
                                                # Get schemas for other uploads - optimize by getting all schemas in one query
                                                schema_warnings = []
                                                # Get all upload IDs to compare (excluding current)
                                                upload_ids_to_check = [str(existing_upload.get("id")) for existing_upload in existing_uploads.data[:10] if existing_upload.get("id") != str(upload_id)]
                                                
                                                if upload_ids_to_check:
                                                    # Batch query: Get all schemas at once
                                                    try:
                                                        all_schemas_result = supabase.table(TABLES["schema_registry"]).select("upload_id, column_name").in_("upload_id", upload_ids_to_check).execute()
                                                        
                                                        # Group schemas by upload_id
                                                        schemas_by_upload = {}
                                                        if all_schemas_result.data:
                                                            for schema_row in all_schemas_result.data:
                                                                upload_id_key = schema_row.get("upload_id")
                                                                if upload_id_key not in schemas_by_upload:
                                                                    schemas_by_upload[upload_id_key] = set()
                                                                schemas_by_upload[upload_id_key].add(schema_row.get("column_name"))
                                                        
                                                        # Compare with each existing upload
                                                        for existing_upload in existing_uploads.data[:10]:
                                                            if existing_upload.get("id") == str(upload_id):
                                                                continue  # Skip current upload
                                                            
                                                            existing_upload_id = existing_upload.get("id")
                                                            existing_columns = schemas_by_upload.get(str(existing_upload_id), set())
                                                            
                                                            if existing_columns:
                                                                # Find differences
                                                                # Only warn about MISSING columns (less than expected)
                                                                # Extra columns (more than expected) are fine
                                                                missing_cols = existing_columns - current_columns
                                                                new_cols = current_columns - existing_columns
                                                                common_cols = existing_columns & current_columns
                                                                
                                                                # Only create warning if there are MISSING columns
                                                                # Extra columns are acceptable, so we don't warn about them
                                                                if missing_cols:
                                                                    schema_warnings.append({
                                                                        "compared_with": existing_upload.get("filename"),
                                                                        "missing_columns": list(missing_cols),
                                                                        "message": f"Missing {len(missing_cols)} column(s) compared to {existing_upload.get('filename')}: {', '.join(list(missing_cols)[:5])}",
                                                                        "has_extra_columns": len(new_cols) > 0,
                                                                        "extra_columns_count": len(new_cols),
                                                                        "common_columns": len(common_cols)
                                                                    })
                                                    except Exception as batch_error:
                                                        print(f"[WARNING] Batch schema comparison failed, falling back to individual queries: {batch_error}")
                                                        # Fallback to individual queries (slower but works)
                                                        for existing_upload in existing_uploads.data[:5]:
                                                            if existing_upload.get("id") == str(upload_id):
                                                                continue
                                                            try:
                                                                existing_schema = supabase.table(TABLES["schema_registry"]).select("column_name").eq("upload_id", existing_upload.get("id")).execute()
                                                                if existing_schema.data:
                                                                    existing_columns = {col['column_name'] for col in existing_schema.data}
                                                                    missing_cols = existing_columns - current_columns
                                                                    if missing_cols:
                                                                        schema_warnings.append({
                                                                            "compared_with": existing_upload.get("filename"),
                                                                            "missing_columns": list(missing_cols),
                                                                            "message": f"Missing {len(missing_cols)} column(s) compared to {existing_upload.get('filename')}: {', '.join(list(missing_cols)[:5])}"
                                                                        })
                                                            except Exception as e:
                                                                print(f"[WARNING] Schema comparison failed for {existing_upload.get('filename')}: {e}")
                                                
                                                if schema_warnings:
                                                    upload_data["schema_warnings"] = schema_warnings
                                                    upload_data["schema_validation"] = {
                                                        "status": "warning",
                                                        "message": f"Some expected columns are missing compared to similar files. This data may not be compatible with all features."
                                                    }
                                                    print(f"[SCHEMA] Found {len(schema_warnings)} files with missing columns")
                                                else:
                                                    # All required columns present, extra columns are fine
                                                    upload_data["schema_validation"] = {
                                                        "status": "ok",
                                                        "message": "Schema compatible with similar files. Extra columns are acceptable."
                                                    }
                                        except Exception as compare_error:
                                            print(f"[WARNING] Schema comparison failed: {compare_error}")
                                            # Don't fail upload if comparison fails
                                    
                            except Exception as schema_error:
                                print(f"[WARNING] Schema detection failed: {schema_error}")
                                import traceback
                                traceback.print_exc()
                        
                        upload_success = True
                except Exception as db_error:
                    print(f"[ERROR] Supabase insert failed: {db_error}")
                    print(f"Error details: {type(db_error).__name__}: {str(db_error)}")
                    import traceback
                    traceback.print_exc()
            
            # Fallback to in-memory storage
            if not upload_success:
                upload_id = f"upload_{datetime.now().timestamp()}"
                upload_info = {
                    "id": upload_id,
                    "filename": file.filename,
                    "upload_type": upload_type or "auto",
                    "data_category": data_category,
                    "timestamp": datetime.now().isoformat(),
                    "status": "completed",
                    "size": file_size,
                    "rows": len(rows),
                    "columns": len(headers)
                }
                upload_history.append(upload_info)
                upload_data = upload_info
            
            # Update upload_data with actual row/column counts
            if upload_data:
                upload_data["row_count"] = len(rows)
                upload_data["column_count"] = len(headers)
                upload_data["rows_inserted"] = rows_inserted
            
            uploaded_files.append(upload_data)
        
        return {
            "success": True,
            "message": f"{len(uploaded_files)} file(s) uploaded successfully",
            "uploads": uploaded_files,
            "total_rows_inserted": sum(f.get("rows_inserted", 0) for f in uploaded_files),
            "file_results": [{
                "success": True,
                "filename": f.get("filename", ""),
                "rows_processed": f.get("row_count", 0),
                "detected_type": f.get("upload_type", "auto")
            } for f in uploaded_files] if uploaded_files else []
        }
    
    except Exception as e:
        print(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.post("/api/csv-preview")
async def preview_csv(file: UploadFile = File(...)):
    """Preview CSV data"""
    return {
        "filename": file.filename,
        "rows": 100,
        "columns": 5,
        "preview": [
            {"col1": "value1", "col2": "value2", "col3": "value3"}
        ]
    }

# ==================== WORKFLOWS ====================
@app.get("/api/workflows")
async def list_workflows():
    """List all workflows"""
    return {
        "workflows": [
            {
                "name": "Data Processing",
                "description": "Process and clean data",
                "status": "active"
            },
            {
                "name": "Report Generation",
                "description": "Generate analytics reports",
                "status": "active"
            }
        ]
    }

@app.post("/api/workflows/{workflow_name}")
async def execute_workflow(workflow_name: str):
    """Execute a workflow"""
    return {
        "workflow_name": workflow_name,
        "execution_id": f"exec_{datetime.now().timestamp()}",
        "status": "running"
    }

# ==================== AGENTS ====================
@app.get("/api/agents")
async def list_agents():
    """List all AI agents"""
    return {
        "agents": [
            {
                "id": "agent1",
                "name": "Data Analyst",
                "description": "Analyzes data patterns",
                "status": "active"
            },
            {
                "id": "agent2",
                "name": "Report Writer",
                "description": "Generates reports",
                "status": "active"
            }
        ]
    }

# ==================== DATA MANAGEMENT ====================
@app.post("/clear-data")
async def clear_all_data():
    """Clear all uploaded data"""
    try:
        if supabase:
            try:
                # Clear Supabase database
                supabase.table(TABLES["uploads"]).delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()
                cleared_count = len(upload_history)
                upload_history.clear()
                return {
                    "success": True,
                    "message": f"Cleared {cleared_count} uploads from database",
                    "cleared_count": cleared_count
                }
            except Exception as db_error:
                print(f"Supabase clear failed: {db_error}")
                # Fall through to in-memory clear
        
        # Clear in-memory storage
        cleared_count = len(upload_history)
        upload_history.clear()
        
        return {
            "success": True,
            "message": f"Cleared {cleared_count} uploads from memory",
            "cleared_count": cleared_count
        }
    except Exception as e:
        print(f"Clear data error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to clear data: {str(e)}")

@app.get("/data-summary")
async def get_data_summary():
    """Get summary of uploaded data"""
    try:
        uploads = []
        total_size = 0
        
        if supabase:
            try:
                # Get from Supabase
                result = supabase.table(TABLES["uploads"]).select("*").execute()
                uploads = result.data if result.data else []
                total_size = sum(upload.get("file_size", 0) for upload in uploads)
            except Exception as db_error:
                print(f"Supabase query failed: {db_error}")
        
        # Fallback to in-memory
        if not uploads:
            total_size = sum(upload.get("size", 0) for upload in upload_history)
            uploads = upload_history
        
        # Create table information based on uploads
        tables = []
        table_types = {}
        
        for upload in uploads:
            upload_type = upload.get("upload_type") or upload.get("data_category") or "auto"
            if upload_type not in table_types:
                table_types[upload_type] = {
                    "count": 0,
                    "total_rows": 0,
                    "total_columns": 0,
                    "latest_upload": upload.get("created_at") or upload.get("timestamp")
                }
            
            table_types[upload_type]["count"] += 1
            table_types[upload_type]["total_rows"] += upload.get("row_count") or upload.get("rows") or 0
            table_types[upload_type]["total_columns"] = max(
                table_types[upload_type]["total_columns"],
                upload.get("column_count") or upload.get("columns") or 0
            )
        
        # Convert table types to table objects
        for upload_type, info in table_types.items():
            table_name = f"{upload_type}_data" if upload_type != "auto" else "auto_detected_data"
            tables.append({
                "id": f"table_{upload_type}",
                "name": table_name,
                "type": upload_type,
                "row_count": info["total_rows"],
                "last_updated": info["latest_upload"],
                "columns": [f"Column_{i+1}" for i in range(info["total_columns"])] if info["total_columns"] > 0 else [],
                "sample_data": []
            })
        
        return {
            "success": True,
            "total_uploads": len(uploads),
            "total_size": total_size,
            "tables": tables
        }
    except Exception as e:
        print(f"Error in get_data_summary: {e}")
        # Return empty tables on error
        return {
            "success": True,
            "total_uploads": 0,
            "total_size": 0,
            "tables": []
        }

@app.delete("/api/delete-data/{upload_type}")
async def delete_data(upload_type: str):
    """Delete data by upload type or filename"""
    try:
        deleted_count = 0
        
        print(f"\n{'='*60}")
        print(f"DELETE REQUEST: upload_type={upload_type}")
        print(f"Supabase connected: {supabase is not None}")
        print(f"{'='*60}")
        
        # Delete from Supabase if available
        if supabase:
            try:
                # First, get all files with this upload type to get their filenames and IDs
                print(f"Querying file_uploads table for upload_type={upload_type}")
                files_result = supabase.table(TABLES["uploads"]).select("*").eq("upload_type", upload_type).execute()
                files_to_delete = files_result.data if files_result.data else []
                
                print(f"[OK] Found {len(files_to_delete)} files with upload_type: {upload_type}")
                
                if len(files_to_delete) == 0:
                    print(f"[WARNING] No files found with upload_type={upload_type}")
                    print(f"Checking all upload types in database...")
                    all_files = supabase.table(TABLES["uploads"]).select("*").execute()
                    if all_files.data:
                        print(f"Available upload_types in database:")
                        for f in all_files.data:
                            print(f"  - {f.get('filename')}: upload_type={f.get('upload_type')}, id={f.get('id')}")
                
                # Delete CSV data from csv_data and analytics_data tables FIRST (before deleting file records)
                deleted_rows = 0
                deleted_csv_data_rows = 0
                for file_info in files_to_delete:
                    filename = file_info.get("filename")
                    file_id = file_info.get("id")
                    print(f"\n📁 Processing file: {filename} (ID: {file_id})")
                    
                    # Delete from csv_data table (primary storage)
                    if file_id:
                        print(f"  Deleting from csv_data where upload_id={file_id}")
                        csv_result = supabase.table(TABLES["csv_data"]).delete().eq("upload_id", file_id).execute()
                        csv_deleted = len(csv_result.data) if csv_result.data else 0
                        deleted_csv_data_rows += csv_deleted
                        print(f"  [OK] Deleted {csv_deleted} rows from csv_data table")
                    
                    if filename:
                        # Delete by category (filename) from analytics_data (backward compatibility)
                        print(f"  Deleting from analytics_data where category={filename}")
                        try:
                            result2 = supabase.table(TABLES["analytics"]).delete().eq("category", filename).execute()
                            rows_deleted = len(result2.data) if result2.data else 0
                            deleted_rows += rows_deleted
                            print(f"  [OK] Deleted {rows_deleted} rows by category={filename}")
                        except Exception as e:
                            print(f"  [WARNING] Delete by category failed: {e}")
                    
                    if file_id:
                        # Also delete by upload_id in metadata from analytics_data
                        print(f"  Deleting from analytics_data where metadata->>upload_id={file_id}")
                        try:
                            result3 = supabase.table(TABLES["analytics"]).delete().eq("metadata->>upload_id", str(file_id)).execute()
                            rows_deleted = len(result3.data) if result3.data else 0
                            deleted_rows += rows_deleted
                            print(f"  [OK] Deleted {rows_deleted} rows by upload_id={file_id}")
                        except Exception as e:
                            print(f"  [WARNING] Delete by upload_id failed: {e}")
                        
                        # Also try to delete by file_name in metadata
                        print(f"  Deleting from analytics_data where metadata->>file_name={filename}")
                        try:
                            result4 = supabase.table(TABLES["analytics"]).delete().eq("metadata->>file_name", filename).execute()
                            rows_deleted2 = len(result4.data) if result4.data else 0
                            deleted_rows += rows_deleted2
                            print(f"  [OK] Deleted {rows_deleted2} rows by file_name in metadata")
                        except Exception as e:
                            print(f"  [WARNING] Delete by file_name failed: {e}")
                    
                    # Delete from schema_registry
                    if file_id:
                        print(f"  Deleting from schema_registry where upload_id={file_id}")
                        schema_result = supabase.table(TABLES["schema_registry"]).delete().eq("upload_id", file_id).execute()
                        schema_deleted = len(schema_result.data) if schema_result.data else 0
                        print(f"  [OK] Deleted {schema_deleted} schema registry entries for upload_id={file_id}")
                
                # Now delete from file_uploads table
                print(f"\n[DELETE] Deleting from file_uploads where upload_type={upload_type}")
                result = supabase.table(TABLES["uploads"]).delete().eq("upload_type", upload_type).execute()
                deleted_files = len(result.data) if result.data else 0
                print(f"[OK] Deleted {deleted_files} file records")
                
                deleted_count = deleted_files + deleted_csv_data_rows + deleted_rows
                
                print(f"\n{'='*60}")
                print(f"[OK] DELETION COMPLETE")
                print(f"Files deleted: {deleted_files}")
                print(f"CSV data rows deleted: {deleted_csv_data_rows}")
                print(f"Analytics data rows deleted: {deleted_rows}")
                print(f"Total: {deleted_count}")
                print(f"{'='*60}\n")
                
                return {
                    "success": True,
                    "message": f"Deleted {deleted_files} uploads, {deleted_csv_data_rows} CSV rows, and {deleted_rows} analytics rows",
                    "deleted_count": deleted_count,
                    "deleted_files": deleted_files,
                    "deleted_csv_data_rows": deleted_csv_data_rows,
                    "deleted_data_rows": deleted_rows
                }
            except Exception as db_error:
                print(f"\n{'='*60}")
                print(f"[ERROR] SUPABASE DELETE FAILED")
                print(f"Error: {db_error}")
                print(f"{'='*60}")
                import traceback
                traceback.print_exc()
                # Fall through to in-memory delete
        
        # Fallback to in-memory storage
        initial_count = len(upload_history)
        upload_history[:] = [u for u in upload_history if u.get("upload_type") != upload_type]
        deleted_count = initial_count - len(upload_history)
        
        return {
            "success": True,
            "message": f"Deleted {deleted_count} uploads",
            "deleted_count": deleted_count
        }
    except Exception as e:
        print(f"Delete error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to delete data: {str(e)}")

@app.delete("/api/delete-file/{file_id}")
async def delete_file_by_id(file_id: str):
    """Delete a specific file by ID"""
    try:
        deleted_count = 0
        
        if supabase:
            try:
                # First get the file info
                file_result = supabase.table(TABLES["uploads"]).select("*").eq("id", file_id).execute()
                file_info = file_result.data[0] if file_result.data else None
                
                if file_info:
                    filename = file_info.get("filename")
                    
                    # Delete the file
                    result = supabase.table(TABLES["uploads"]).delete().eq("id", file_id).execute()
                    deleted_files = len(result.data) if result.data else 0
                    
                    # Delete associated data
                    result2 = supabase.table(TABLES["analytics"]).delete().eq("category", filename).execute()
                    deleted_rows = len(result2.data) if result2.data else 0
                    
                    deleted_count = deleted_files + deleted_rows
                    
                    return {
                        "success": True,
                        "message": f"Deleted file {filename} and {deleted_rows} data rows",
                        "deleted_count": deleted_count,
                        "deleted_files": deleted_files,
                        "deleted_data_rows": deleted_rows
                    }
                else:
                    raise HTTPException(status_code=404, detail="File not found")
            except Exception as db_error:
                print(f"Supabase delete failed: {db_error}")
                raise HTTPException(status_code=500, detail=f"Failed to delete file: {str(db_error)}")
        
        raise HTTPException(status_code=500, detail="Supabase not available")
    except HTTPException:
        raise
    except Exception as e:
        print(f"Delete file error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to delete file: {str(e)}")

@app.get("/insights")
@app.get("/api/ai-insights")
async def get_insights():
    """Get AI insights"""
    insights = [
        {
            "id": "insight_1",
            "title": "Revenue Growth Accelerating",
            "description": "Q4 revenue is growing 23% faster than Q3, driven by holiday sales",
            "confidence": 0.94,
            "priority": "high",
            "type": "positive"
        },
        {
            "id": "insight_2",
            "title": "Unusual Customer Behavior",
            "description": "Customer acquisition cost spiked 40% in the last 3 days",
            "confidence": 0.87,
            "priority": "medium",
            "type": "warning"
        },
        {
            "id": "insight_3",
            "title": "Email Campaign Impact",
            "description": "Email open rates correlate strongly with same-day sales (+0.73)",
            "confidence": 0.91,
            "priority": "high",
            "type": "insight"
        }
    ]
    return {"insights": insights}

@app.get("/api/schema-registry")
async def get_schema_registry():
    """Get all registered schemas"""
    try:
        if supabase:
            try:
                # Get all schema registry entries grouped by upload_id
                result = supabase.table(TABLES["schema_registry"]).select("*").execute()
                
                if result.data and len(result.data) > 0:
                    # Group by upload_id
                    schemas_by_upload = {}
                    for row in result.data:
                        upload_id = row.get('upload_id')
                        if upload_id not in schemas_by_upload:
                            schemas_by_upload[upload_id] = {
                                "upload_id": upload_id,
                                "columns": {}
                            }
                        
                        schemas_by_upload[upload_id]["columns"][row['column_name']] = {
                            "detected_type": row['detected_type'],
                            "sample_values": row.get('sample_values', []),
                            "null_count": row.get('null_count', 0),
                            "unique_count": row.get('unique_count', 0)
                        }
                    
                    schemas = list(schemas_by_upload.values())
                    return {
                        "success": True,
                        "schemas": schemas,
                        "total_schemas": len(schemas)
                    }
            except Exception as db_error:
                print(f"[WARNING] Schema registry query failed: {db_error}")
                import traceback
                traceback.print_exc()
        
        # Return empty if no Supabase or no data
        return {
            "success": True,
            "schemas": [],
            "total_schemas": 0,
            "message": "Schema registry not available"
        }
    except Exception as e:
        print(f"Error getting schema registry: {e}")
        import traceback
        traceback.print_exc()
        return {
            "success": True,
            "schemas": [],
            "total_schemas": 0,
            "message": f"Schema registry retrieval failed: {str(e)}"
        }

@app.get("/api/schema/{upload_id}")
async def get_schema(upload_id: str):
    """Get detected schema for a file upload"""
    try:
        if supabase:
            try:
                result = supabase.table(TABLES["schema_registry"]).select("*").eq("upload_id", upload_id).execute()
                
                if result.data and len(result.data) > 0:
                    # Group columns
                    columns = {}
                    for row in result.data:
                        columns[row['column_name']] = {
                            "detected_type": row['detected_type'],
                            "sample_values": row.get('sample_values', []),
                            "null_count": row.get('null_count', 0),
                            "unique_count": row.get('unique_count', 0)
                        }
                    
                    return {
                        "success": True,
                        "upload_id": upload_id,
                        "schema": columns
                    }
            except Exception as db_error:
                print(f"[WARNING] Schema registry query failed: {db_error}")
                # If schema_registry table doesn't exist, return empty schema
                return {
                    "success": True,
                    "upload_id": upload_id,
                    "schema": {},
                    "message": "Schema registry not available"
                }
        
        return {
            "success": True,
            "upload_id": upload_id,
            "schema": {},
            "message": "Schema not found for this upload"
        }
    except Exception as e:
        print(f"Error getting schema: {e}")
        # Don't throw 500, return empty schema instead
        return {
            "success": True,
            "upload_id": upload_id,
            "schema": {},
            "message": f"Schema retrieval failed: {str(e)}"
        }

# ==================== FORECASTING & ANALYTICS ====================
@app.post("/api/forecast")
async def create_forecast(request: ForecastRequest):
    """Generate forecast for uploaded data"""
    try:
        print(f"[FORECAST] Starting forecast generation for upload_id: {request.upload_id}")
        
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        # Try to get data from csv_data table first (preferred method)
        try:
            print(f"[FORECAST] Attempting to load from csv_data table...")
            # First validate columns exist BEFORE loading all data
            sample_result = supabase.table(TABLES["csv_data"]).select("row_data").eq("upload_id", request.upload_id).limit(1).execute()
            
            if not sample_result.data or len(sample_result.data) == 0:
                raise HTTPException(status_code=404, detail=f"No data found for upload_id: {request.upload_id}")
            
            # Get column names from sample
            sample_row = sample_result.data[0].get('row_data', {})
            available_columns_sample = list(sample_row.keys()) if isinstance(sample_row, dict) else []
            
            # Validate metric_column exists BEFORE loading all data
            if request.metric_column and request.metric_column not in available_columns_sample:
                available_str = ", ".join(available_columns_sample[:10]) if available_columns_sample else "none"
                raise HTTPException(
                    status_code=400,
                    detail=f"Required column '{request.metric_column}' is not present in this data. Available columns: {available_str}. Please ensure your CSV file contains the '{request.metric_column}' column."
                )
            
            # Now load all data (with limit for safety)
            MAX_FORECAST_ROWS = 10000  # Limit for forecasting performance
            csv_result = supabase.table(TABLES["csv_data"]).select("*").eq("upload_id", request.upload_id).order("row_index").limit(MAX_FORECAST_ROWS).execute()
            
            if csv_result.data and len(csv_result.data) > 0:
                print(f"[FORECAST] Found {len(csv_result.data)} rows in csv_data table")
                if len(csv_result.data) >= MAX_FORECAST_ROWS:
                    print(f"[FORECAST] Warning: Data limited to {MAX_FORECAST_ROWS} rows for forecasting")
                # Extract row_data from each item
                data = [row.get('row_data', {}) for row in csv_result.data if row.get('row_data')]
                
                # Debug: Show what columns are actually available
                if data and len(data) > 0:
                    actual_columns = list(data[0].keys()) if isinstance(data[0], dict) else []
                    print(f"[FORECAST] Actual columns in data: {actual_columns}")
                    print(f"[FORECAST] Looking for metric column: '{request.metric_column}'")
            else:
                print(f"[FORECAST] No data in csv_data, trying analytics_data...")
                # Fallback to analytics_data table
                upload_result = supabase.table(TABLES["uploads"]).select("*").eq("id", request.upload_id).execute()
                
                if not upload_result.data or len(upload_result.data) == 0:
                    raise HTTPException(status_code=404, detail=f"Upload not found with id: {request.upload_id}")
                
                filename = upload_result.data[0].get('filename')
                print(f"[FORECAST] Found upload with filename: {filename}")
                
                # Get analytics data
                result = supabase.table(TABLES["analytics"]).select("metadata").eq("category", filename).execute()
                
                if not result.data or len(result.data) == 0:
                    raise HTTPException(status_code=404, detail=f"No data found for upload: {filename}")
                
                # Extract CSV row data from metadata
                from forecasting_service import load_csv_from_analytics
                data = load_csv_from_analytics(result.data)
                print(f"[FORECAST] Extracted {len(data) if data else 0} rows from analytics_data")
        
        except HTTPException:
            # Re-raise HTTP exceptions (404, 400, etc.) with their original status codes
            raise
        except Exception as load_error:
            print(f"[FORECAST] Error loading data: {load_error}")
            import traceback
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=f"Failed to load data: {str(load_error)}")
        
        if not data or len(data) == 0:
            raise HTTPException(status_code=400, detail="No data available for forecast - upload might be empty")
        
        # Extract actual column names from data for date_column check
        # Data is now already extracted (row_data unwrapped)
        if data and isinstance(data[0], dict):
            available_columns = list(data[0].keys())
        else:
            available_columns = []
        
        # Validate date_column exists (if provided)
        if request.date_column and request.date_column not in available_columns:
            # Date column is optional (we can generate dates), but warn if explicitly requested
            print(f"[FORECAST] Warning: Date column '{request.date_column}' not found, will generate dates")
        
        print(f"[FORECAST] Generating forecast with {len(data)} data points for metric: {request.metric_column}")
        
        # Generate forecast
        try:
            forecast_result = generate_forecast(
                data=data,
                metric_column=request.metric_column,
                date_column=request.date_column,
                periods=request.periods
            )
            print(f"[FORECAST] Forecast generated successfully with {len(forecast_result.get('forecast_data', []))} predictions")
        except Exception as forecast_error:
            print(f"[FORECAST] Error generating forecast: {forecast_error}")
            import traceback
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=f"Forecast generation failed: {str(forecast_error)}")
        
        # Store forecast in database (optional - don't fail if this errors)
        try:
            forecast_result_db = supabase.table(TABLES["forecasts"]).insert({
                "upload_id": request.upload_id,  # Now has FK constraint
                "metric_name": request.metric_column,
                "forecast_data": forecast_result['forecast_data'],
                "confidence_interval": forecast_result.get('confidence_interval', {}),
                "model_type": forecast_result.get('model_type', 'prophet')
            }).execute()
            
            if forecast_result_db.data and len(forecast_result_db.data) > 0:
                forecast_id = forecast_result_db.data[0].get('id')
                print(f"[FORECAST] Stored forecast in database with id: {forecast_id}")
            else:
                forecast_id = f"forecast_{datetime.now().timestamp()}"
                print(f"[FORECAST] Forecast stored but no ID returned")
        except Exception as store_error:
            print(f"[FORECAST] Warning: Failed to store forecast in DB: {store_error}")
            import traceback
            traceback.print_exc()
            # Don't fail the request if storage fails
            forecast_id = f"forecast_{datetime.now().timestamp()}"
        
        return {
            "success": True,
            "forecast_id": forecast_id,
            "forecast": forecast_result
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[FORECAST] Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to generate forecast: {str(e)}")

@app.get("/api/forecast/{forecast_id}")
async def get_forecast(forecast_id: str):
    """Retrieve stored forecast"""
    try:
        # In a real implementation, this would fetch from forecasts table
        return {
            "success": True,
            "forecast_id": forecast_id,
            "message": "Forecast retrieved"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve forecast: {str(e)}")

@app.post("/api/segment/customers")
async def create_customer_segments(request: SegmentRequest):
    """Generate customer segments using clustering"""
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        # Try to load from csv_data first (preferred)
        csv_result = supabase.table(TABLES["csv_data"]).select("*").eq("upload_id", request.upload_id).limit(10000).execute()
        
        if csv_result.data and len(csv_result.data) > 0:
            # Extract row_data from each item
            data = [row.get('row_data', {}) for row in csv_result.data if row.get('row_data')]
            print(f"[SEGMENT] Loaded {len(data)} rows from csv_data table")
        else:
            # Fallback to analytics_data
            upload_result = supabase.table(TABLES["uploads"]).select("*").eq("id", request.upload_id).execute()
            
            if not upload_result.data:
                raise HTTPException(status_code=404, detail="Upload not found")
            
            filename = upload_result.data[0].get('filename')
            result = supabase.table(TABLES["analytics"]).select("metadata").eq("category", filename).execute()
            
            if not result.data:
                raise HTTPException(status_code=404, detail="No data found for this upload")
            
            # Extract CSV row data from metadata
            from forecasting_service import load_csv_from_analytics
            data = load_csv_from_analytics(result.data)
            print(f"[SEGMENT] Loaded {len(data)} rows from analytics_data table")
        
        if not data or len(data) == 0:
            raise HTTPException(status_code=400, detail="No data available for segmentation")
        
        # Generate segments
        segments_result = segment_customers(
            data=data,
            features=request.features,
            n_clusters=request.n_clusters
        )
        
        return {
            "success": True,
            "segments": segments_result
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Segmentation error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to generate segments: {str(e)}")

# ============================================================================
# SHOPIFY INTEGRATION ENDPOINTS
# ============================================================================

from integrations.shopify_connector import ShopifyConnector

@app.post("/api/integrations/shopify/authorize")
async def shopify_authorize(
    request: dict,
    tenant_id: str = Depends(get_current_tenant_id)
):
    """Generate Shopify OAuth authorization URL"""
    try:
        shop_name = request.get('shop_name')
        
        if not shop_name:
            raise HTTPException(status_code=400, detail="Shop name is required")
        
        from integrations.shopify_connector import ShopifyConnector
        connector = ShopifyConnector(tenant_id, {})
        auth_url = connector.get_authorization_url(shop_name)
        
        return {
            "success": True,
            "authorization_url": auth_url
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate authorization URL: {str(e)}")

@app.get("/api/integrations/shopify/callback")
async def shopify_callback(
    shop: str, 
    code: str,
    tenant_id: str = Depends(get_current_tenant_id)
):
    """Handle Shopify OAuth callback and store credentials"""
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        from integrations.shopify_connector import ShopifyConnector
        connector = ShopifyConnector(tenant_id, {})
        token_data = connector.exchange_code_for_token(shop, code)
        
        # Store credentials in integrations table with tenant_id
        integration_data = {
            "tenant_id": tenant_id,
            "integration_type": "shopify",
            "connection_name": shop,
            "credentials": {
                "shop_name": shop,
                "access_token": token_data.get("access_token"),
                "scope": token_data.get("scope")
            },
            "is_active": True,
            "sync_status": "connected"
        }
        
        result = supabase.table(TABLES["integrations"]).insert(integration_data).execute()
        
        return {
            "success": True,
            "message": "Shopify integration connected successfully",
            "integration_id": result.data[0]["id"] if result.data else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to complete Shopify connection: {str(e)}")

@app.post("/api/integrations/shopify/sync")
async def shopify_sync(request: dict):
    """Sync orders from Shopify"""
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        integration_id = request.get('integration_id')
        
        # Get integration credentials
        result = supabase.table(TABLES["integrations"]).select("*").eq("id", integration_id).execute()
        
        if not result.data:
            raise HTTPException(status_code=404, detail="Integration not found")
        
        integration = result.data[0]
        credentials = integration.get('credentials', {})
        access_token = credentials.get('access_token')
        shop_name = integration.get('connection_name')
        
        if not access_token:
            raise HTTPException(status_code=400, detail="No access token found")
        
        connector = ShopifyConnector()
        
        # Get last sync date
        last_sync = integration.get('last_sync')
        last_sync_date = datetime.fromisoformat(last_sync) if last_sync else None
        
        # Sync orders
        sync_result = connector.sync_orders(shop_name, access_token, last_sync_date)
        
        if sync_result['success']:
            # Store synced orders in analytics_data
            orders = sync_result.get('orders', [])
            
            if orders:
                data_rows = []
                for order in orders:
                    data_rows.append({
                        "metric_name": "order_revenue",
                        "metric_value": order['total_amount'],
                        "date": datetime.fromisoformat(order['order_date']).date(),
                        "category": f"shopify_order_{order['order_id']}",
                        "metadata": order
                    })
                
                if data_rows:
                    supabase.table(TABLES["analytics"]).insert(data_rows).execute()
            
            # Update last sync time
            supabase.table(TABLES["integrations"]).update({
                "last_sync": sync_result['sync_date'],
                "sync_status": "success",
                "updated_at": datetime.now().isoformat()
            }).eq("id", integration_id).execute()
        
        return sync_result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Shopify sync error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to sync Shopify orders: {str(e)}")

@app.get("/api/search")
async def search(q: str = ""):
    """Global search across conversations, files, and system resources"""
    if not q or len(q) < 2:
        return {"results": []}
    
    query_lower = q.lower()
    results = []
    
    try:
        # Search conversations
        if supabase:
            try:
                convs = supabase.table(TABLES["conversations"]).select("*").execute()
                for conv in (convs.data or []):
                    title = conv.get("title", "")
                    conv_id = conv.get("conversation_id", "")
                    if query_lower in title.lower() or query_lower in conv_id.lower():
                        results.append({
                            "id": f"conv_{conv_id}",
                            "type": "conversation",
                            "title": title or f"Conversation {conv_id[:8]}",
                            "description": f"Chat conversation from {conv.get('created_at', 'Unknown date')}",
                            "url": f"/chat?id={conv_id}",
                            "lastAccessed": conv.get("updated_at") or conv.get("created_at"),
                            "category": "Conversations"
                        })
            except Exception as e:
                print(f"Search conversations error: {e}")
        
        # Search uploaded files
        if supabase:
            try:
                files = supabase.table(TABLES["uploads"]).select("*").execute()
                for file in (files.data or []):
                    filename = file.get("filename", "")
                    upload_type = file.get("upload_type", "")
                    if query_lower in filename.lower() or query_lower in upload_type.lower():
                        results.append({
                            "id": f"file_{file.get('upload_id')}",
                            "type": "analysis",
                            "title": filename,
                            "description": f"{upload_type.title()} data - {file.get('rows', 0)} rows",
                            "url": "/data",
                            "lastAccessed": file.get("created_at"),
                            "category": "Data Files"
                        })
            except Exception as e:
                print(f"Search files error: {e}")
        
        # Static system resources
        static_resources = [
            {
                "id": "settings_profile",
                "type": "setting",
                "title": "Profile Settings",
                "description": "Update your profile information and preferences",
                "url": "/settings/profile",
                "category": "Settings"
            },
            {
                "id": "settings_workspace",
                "type": "setting",
                "title": "Workspace Settings",
                "description": "Manage workspace configuration and team settings",
                "url": "/settings/workspace",
                "category": "Settings"
            },
            {
                "id": "data_management",
                "type": "analysis",
                "title": "Data Management",
                "description": "Upload and manage your business data",
                "url": "/data",
                "category": "Data & Analytics"
            },
            {
                "id": "dashboard_main",
                "type": "analysis",
                "title": "Dashboard",
                "description": "View your business metrics and insights",
                "url": "/main",
                "category": "Data & Analytics"
            },
            {
                "id": "analytics_page",
                "type": "analysis",
                "title": "Analytics",
                "description": "Deep dive into your business analytics",
                "url": "/analytics",
                "category": "Data & Analytics"
            },
            {
                "id": "integrations_page",
                "type": "integration",
                "title": "Integrations",
                "description": "Connect external services and platforms",
                "url": "/integrations",
                "category": "Integrations"
            },
            {
                "id": "agents_page",
                "type": "agent",
                "title": "AI Agents",
                "description": "Manage and configure AI agents",
                "url": "/agents",
                "category": "AI & Automation"
            },
            {
                "id": "schema_registry",
                "type": "analysis",
                "title": "Schema Registry",
                "description": "View and manage data schemas",
                "url": "/schemas",
                "category": "Data & Analytics"
            },
            {
                "id": "pipeline_status",
                "type": "analysis",
                "title": "Pipeline Status",
                "description": "Monitor data processing pipelines",
                "url": "/pipeline",
                "category": "Data & Analytics"
            }
        ]
        
        for resource in static_resources:
            if (query_lower in resource["title"].lower() or 
                query_lower in resource["description"].lower()):
                results.append(resource)
        
        # Limit results to top 20
        results = results[:20]
        
        return {"results": results}
        
    except Exception as e:
        print(f"Search error: {e}")
        import traceback
        traceback.print_exc()
        return {"results": []}

@app.get("/api/integrations")
async def get_integrations(tenant_id: str = Depends(get_current_tenant_id)):
    """Get all integrations for current tenant"""
    try:
        if not supabase:
            return {"integrations": []}
        
        result = supabase.table(TABLES["integrations"]).select("*").eq(
            "tenant_id", tenant_id
        ).execute()
        
        return {
            "success": True,
            "integrations": result.data or []
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get integrations: {str(e)}")

# ==================== INTEGRATIONS MANAGEMENT (Multi-Tenant) ====================

@app.post("/api/integrations/sync/{integration_id}")
async def sync_integration(
    integration_id: str,
    tenant_id: str = Depends(get_current_tenant_id)
):
    """Manually trigger sync for a specific integration"""
    try:
        from services.sync_service import get_sync_service
        
        sync_service = get_sync_service()
        result = sync_service.sync_integration(integration_id, tenant_id)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to sync integration: {str(e)}")

@app.post("/api/integrations/sync-all")
async def sync_all_integrations(tenant_id: str = Depends(get_current_tenant_id)):
    """Manually trigger sync for all active integrations"""
    try:
        from services.sync_service import get_sync_service
        
        sync_service = get_sync_service()
        result = sync_service.sync_all_integrations(tenant_id)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to sync integrations: {str(e)}")

@app.get("/api/integrations/{integration_id}/status")
async def get_integration_status(
    integration_id: str,
    tenant_id: str = Depends(get_current_tenant_id)
):
    """Get sync status for a specific integration"""
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        result = supabase.table(TABLES["integrations"]).select("*").eq(
            "id", integration_id
        ).eq("tenant_id", tenant_id).execute()
        
        if not result.data or len(result.data) == 0:
            raise HTTPException(status_code=404, detail="Integration not found")
        
        integration = result.data[0]
        
        return {
            "success": True,
            "integration_id": integration_id,
            "sync_status": integration.get("sync_status"),
            "last_sync": integration.get("last_sync"),
            "is_active": integration.get("is_active")
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get integration status: {str(e)}")

# ==================== TESTING ENDPOINTS (No API Credentials Needed) ====================

class TestIntegrationRequest(BaseModel):
    num_orders: Optional[int] = 10
    num_payments: Optional[int] = 10

@app.post("/api/integrations/test/create")
async def create_test_integration(
    request: Optional[TestIntegrationRequest] = None,
    tenant_id: str = Depends(get_current_tenant_id)
):
    """
    Create a test integration that generates mock data.
    Perfect for testing without real API credentials!
    """
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        # Get values from request body or use defaults
        if request:
            num_orders = int(request.num_orders) if request.num_orders is not None else 10
            num_payments = int(request.num_payments) if request.num_payments is not None else 10
        else:
            num_orders = 10
            num_payments = 10
        
        print(f"[DEBUG] Creating test integration with num_orders={num_orders}, num_payments={num_payments}")
        
        # Create test integration - use 'credentials' column (not 'config')
        integration_data = {
            "tenant_id": tenant_id,
            "integration_type": "test", 
            "source_type": "test",
            "connection_name": "Test Integration (Mock Data)",
            "credentials": {
                "test_mode": True,
                "source_type": "test",
                "num_orders": num_orders,
                "num_payments": num_payments,
                "start_date": (datetime.now() - timedelta(days=30)).isoformat()
            },
            "is_active": True,
            "sync_status": "ready"
        }
        
        print(f"[DEBUG] Integration data: {integration_data}")
        
        result = supabase.table(TABLES["integrations"]).insert(integration_data).execute()
        
        if not result.data or len(result.data) == 0:
            raise HTTPException(
                status_code=500, 
                detail="Integration was not created. Check backend logs and database permissions."
            )
        
        # Verify credentials were saved
        saved_integration = result.data[0]
        saved_credentials = saved_integration.get("credentials", {})
        print(f"[DEBUG] Saved credentials: {saved_credentials}")
        print(f"[DEBUG] Saved num_orders: {saved_credentials.get('num_orders')}")
        print(f"[DEBUG] Saved num_payments: {saved_credentials.get('num_payments')}")
        
        return {
            "success": True,
            "message": "Test integration created successfully",
            "integration_id": result.data[0]["id"],
            "tenant_id": tenant_id,
            "saved_config": {
                "num_orders": saved_credentials.get("num_orders"),
                "num_payments": saved_credentials.get("num_payments")
            },
            "note": "This integration generates mock data - no API credentials needed!"
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Error creating integration: {error_details}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to create test integration: {str(e)}. Check backend console for details."
        )

@app.post("/api/integrations/test/sync/{integration_id}")
async def test_sync_integration(
    integration_id: str,
    tenant_id: str = Depends(get_current_tenant_id)
):
    """
    Test sync a specific integration (works with test integrations).
    This will generate mock data and process it through the entire ETL pipeline.
    """
    try:
        from services.sync_service import get_sync_service
        
        # First verify the integration exists
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        integration_check = supabase.table(TABLES["integrations"]).select("*").eq(
            "id", integration_id
        ).eq("tenant_id", tenant_id).execute()
        
        if not integration_check.data or len(integration_check.data) == 0:
            raise HTTPException(
                status_code=404, 
                detail=f"Integration not found. Integration ID: {integration_id}, Tenant ID: {tenant_id}"
            )
        
        sync_service = get_sync_service()
        result = sync_service.sync_integration(integration_id, tenant_id)
        
        if not result.get("success", False):
            raise HTTPException(
                status_code=400,
                detail=result.get("error", "Sync failed")
            )
        
        return {
            **result,
            "message": "Test sync completed! Check raw_orders, raw_payments, orders, and payments tables."
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to test sync: {str(e)}")

@app.get("/api/integrations/debug/list")
async def list_all_integrations(
    tenant_id: str = Depends(get_current_tenant_id)
):
    """
    Debug endpoint: List all integrations for your tenant.
    Useful for finding the correct integration_id.
    """
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        result = supabase.table(TABLES["integrations"]).select("*").eq(
            "tenant_id", tenant_id
        ).execute()
        
        return {
            "success": True,
            "tenant_id": tenant_id,
            "count": len(result.data) if result.data else 0,
            "integrations": result.data or [],
            "message": "Use the 'id' field from any integration to sync it"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list integrations: {str(e)}")

@app.get("/api/integrations/test/data")
async def get_test_data_summary(
    tenant_id: str = Depends(get_current_tenant_id)
):
    """
    Get summary of test data in the system.
    Shows counts from raw tables, processed tables, and staging views.
    """
    try:
        if not supabase:
            raise HTTPException(status_code=500, detail="Supabase not available")
        
        # Count raw orders
        raw_orders_count = supabase.table("raw_orders").select("id", count="exact").eq(
            "tenant_id", tenant_id
        ).execute()
        
        # Count raw payments
        raw_payments_count = supabase.table("raw_payments").select("id", count="exact").eq(
            "tenant_id", tenant_id
        ).execute()
        
        # Count processed orders
        orders_count = supabase.table("orders").select("id", count="exact").eq(
            "tenant_id", tenant_id
        ).execute()
        
        # Count processed payments
        payments_count = supabase.table("payments").select("id", count="exact").eq(
            "tenant_id", tenant_id
        ).execute()
        
        # Get sample from staging view
        try:
            sample_orders = supabase.table("stg_orders").select("*").eq(
                "tenant_id", tenant_id
            ).limit(5).execute()
        except:
            sample_orders = {"data": []}
        
        return {
            "success": True,
            "tenant_id": tenant_id,
            "summary": {
                "raw_orders": raw_orders_count.count or 0,
                "raw_payments": raw_payments_count.count or 0,
                "processed_orders": orders_count.count or 0,
                "processed_payments": payments_count.count or 0,
            },
            "sample_orders": sample_orders.data[:3] if sample_orders.data else [],
            "message": "Use /api/integrations/test/create to create a test integration, then sync it!"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get test data summary: {str(e)}")

@app.get("/api/market/pulse")
async def get_market_pulse(industry: str = "organic-food"):
    """
    Get market pulse data - external market signals (news, trends, competitors)
    For MVP, returns mock data. In production, this would integrate with:
    - NewsAPI for industry news
    - Google Trends API for keyword trends
    - Custom competitor tracking
    """
    try:
        # MVP: Return mock market data
        # In production, this would fetch from external APIs
        import random
        from datetime import datetime, timedelta
        
        # Mock trends data
        trends = [
            {"keyword": "organic snacks", "trend_score": random.randint(75, 90)},
            {"keyword": "clean label", "trend_score": random.randint(60, 75)},
            {"keyword": "sustainable packaging", "trend_score": random.randint(50, 65)},
            {"keyword": "plant-based", "trend_score": random.randint(70, 85)}
        ]
        
        # Mock news data
        news_items = [
            {"title": "Organic snack demand rises 10% this quarter", "sentiment": 0.8},
            {"title": "Supply chain shortages impact local organic brands", "sentiment": -0.5},
            {"title": "Consumer shift to healthy options accelerates", "sentiment": 0.9},
            {"title": "New regulations favor organic food producers", "sentiment": 0.7}
        ]
        
        # Mock competitor data
        competitors = [
            {"name": "GreenBite", "event": "launched new product line"},
            {"name": "PureSnack", "event": "expanded presence on Blinkit"},
            {"name": "VitalCrunch", "event": "raised $15M in Series B funding"},
            {"name": "Healthy Snacks Co", "event": "announced partnership with major retailer"}
        ]
        
        # Generate insight based on industry
        insights = {
            "organic-food": "Organic snack searches up 14% this week — aligns with your 8% rise in revenue.",
            "e-commerce": "E-commerce traffic increased 12% — matches your order volume growth.",
            "retail": "Retail foot traffic up 6% — correlates with your sales increase."
        }
        
        insight = insights.get(industry, "Market signals show positive momentum in your industry.")
        
        return {
            "industry": industry.replace("-", " "),
            "trends": trends[:3],  # Top 3 trends
            "news": news_items[:3],  # Top 3 news items
            "competitors": competitors[:3],  # Top 3 competitors
            "last_updated": datetime.now().isoformat(),
            "insight": insight
        }
        
    except Exception as e:
        print(f"Market pulse error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to get market pulse: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
