"""
Database models and Supabase client setup
"""
from supabase import create_client, Client
import os
from typing import Optional
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize Supabase client
url: Optional[str] = os.environ.get("SUPABASE_URL")
# Use SERVICE_ROLE key for backend (bypasses RLS, has full access)
# Try multiple env var names for compatibility
service_key: Optional[str] = (
    os.environ.get("SUPABASE_SERVICE_KEY") or 
    os.environ.get("SUPABASE_ANON_KEY")  # Sometimes mislabeled in .env
)
anon_key: Optional[str] = os.environ.get("SUPABASE_KEY")
key = service_key or anon_key

if url and key:
    supabase: Client = create_client(url, key)
    key_type = "service_role" if service_key else "anon"
    print(f"✓ Supabase client initialized successfully (using {key_type} key)")
else:
    supabase: Optional[Client] = None
    print("⚠ Supabase not configured - using in-memory storage")

# Database Table Names
TABLES = {
    "uploads": "file_uploads",
    "csv_data": "csv_data",
    "conversations": "conversations", 
    "messages": "messages",
    "analytics": "analytics_data",
    "schema_registry": "schema_registry",
    "integrations": "integrations",
    "forecasts": "forecasts",
    "waitlist": "waitlist",
}

# Allowed test user emails (can register)
ALLOWED_TEST_USERS = [
    "testuser1@olynk.ai",
    "testuser2@olynk.ai",
]

async def init_database():
    """Initialize database tables if they don't exist"""
    if not supabase:
        print("Skipping database initialization - Supabase not configured")
        return
    
    print("Initializing database tables...")
    
    # Tables will be created via SQL in Supabase dashboard
    # We'll just verify the connection works
    try:
        # Test query
        supabase.table(TABLES["uploads"]).select("*").limit(1).execute()
        print("Database connection verified")
    except Exception as e:
        print(f"Database tables may not exist yet: {e}")
        print("Please run the SQL schema in Supabase dashboard")
