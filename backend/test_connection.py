#!/usr/bin/env python3
"""
Quick test to check if backend can connect to Supabase
"""
import os
from dotenv import load_dotenv

print("="*60)
print("SUPABASE CONNECTION TEST")
print("="*60)
print()

# Load environment variables
load_dotenv()

# Check if variables are set
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

print("Step 1: Checking environment variables...")
print(f"  SUPABASE_URL: {'SET' if SUPABASE_URL else 'NOT SET'}")
print(f"  SUPABASE_KEY: {'SET' if SUPABASE_KEY else 'NOT SET'}")

if SUPABASE_URL:
    print(f"  URL Value: {SUPABASE_URL}")

if SUPABASE_KEY:
    key_type = 'Service Role' if len(SUPABASE_KEY) > 200 else 'Anon Key'
    print(f"  Key Type: {key_type} (length: {len(SUPABASE_KEY)})")
    print(f"  Key Preview: {SUPABASE_KEY[:20]}...{SUPABASE_KEY[-10:]}")

print()

if not SUPABASE_URL or not SUPABASE_KEY:
    print("[ERROR] Environment variables not set!")
    print()
    print("Fix:")
    print("1. Create backend/.env file")
    print("2. Add these lines:")
    print("   SUPABASE_URL=https://ftidfmfrsplgpcuzzdqv.supabase.co")
    print("   SUPABASE_KEY=your_key_here")
    print()
    print("Get keys from: https://supabase.com/dashboard")
    print("  -> Settings -> API")
    exit(1)

print("Step 2: Testing Supabase connection...")
try:
    from supabase import create_client
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    print("[OK] Supabase client created successfully")
except Exception as e:
    print(f"[ERROR] Failed to create client: {e}")
    exit(1)

print()
print("Step 3: Testing database query...")
try:
    # Try a simple query
    result = supabase.table("file_uploads").select("id").limit(1).execute()
    print("[OK] Database query successful")
    print(f"  Query returned: {len(result.data) if result.data else 0} rows")
except Exception as e:
    print(f"[ERROR] Database query failed: {e}")
    print()
    print("This could mean:")
    print("- Tables don't exist (run schema SQL)")
    print("- Wrong credentials")
    print("- Network issue")
    exit(1)

print()
print("Step 4: Testing waitlist table...")
try:
    result = supabase.table("waitlist").select("id").limit(1).execute()
    print("[OK] Waitlist table accessible")
    print(f"  Found: {len(result.data) if result.data else 0} entries")
except Exception as e:
    error_str = str(e)
    if "relation" in error_str.lower() and "does not exist" in error_str.lower():
        print("[ERROR] Waitlist table doesn't exist")
        print()
        print("Fix: Run the schema SQL in Supabase Dashboard")
        print("  1. Go to SQL Editor")
        print("  2. Run backend/supabase_schema.sql")
    elif "permission" in error_str.lower() or "policy" in error_str.lower():
        print("[ERROR] Permission denied (RLS policy)")
        print()
        print("Fix: Use service_role key (not anon key)")
        print("  Get it from: Supabase Dashboard -> Settings -> API")
    else:
        print(f"[ERROR] {error_str}")
    exit(1)

print()
print("="*60)
print("[SUCCESS] All checks passed!")
print("="*60)
print()
print("Backend should be able to:")
print("  - Connect to Supabase")
print("  - Query database")
print("  - Access waitlist table")
print()
print("If backend still has issues, restart it:")
print("  python main.py")

