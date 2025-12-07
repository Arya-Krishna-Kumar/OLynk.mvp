"""
Quick script to get a JWT token from Supabase Auth
Run this to get your JWT token for testing integrations
"""
import os
import sys
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

def get_jwt_token(email: str, password: str):
    """Get JWT token by logging in with email and password"""
    
    # Get Supabase credentials
    supabase_url = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_ANON_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    
    if not supabase_url or not supabase_key:
        print("❌ Error: Supabase credentials not found!")
        print("\nPlease set these environment variables:")
        print("  SUPABASE_URL=https://your-project.supabase.co")
        print("  SUPABASE_ANON_KEY=your-anon-key")
        print("\nOr add them to your .env file")
        sys.exit(1)
    
    try:
        # Create Supabase client
        supabase: Client = create_client(supabase_url, supabase_key)
        
        print(f"🔐 Attempting to login as: {email}")
        
        # Sign in
        response = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })
        
        if response.user and response.session:
            token = response.session.access_token
            user_id = response.user.id
            
            print("\n✅ Login successful!")
            print(f"👤 User ID: {user_id}")
            print(f"📧 Email: {response.user.email}")
            print(f"\n🔑 JWT Token:")
            print("-" * 80)
            print(token)
            print("-" * 80)
            print("\n💡 Copy this token and use it in your API requests:")
            print(f"   Authorization: Bearer {token[:50]}...")
            print("\n📋 Example curl command:")
            print(f'   curl -X GET http://localhost:8000/api/auth/me \\')
            print(f'     -H "Authorization: Bearer {token[:50]}..."')
            
            return token
        else:
            print("❌ Login failed: No session created")
            sys.exit(1)
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print("\n💡 Make sure:")
        print("   1. Your email and password are correct")
        print("   2. You have created a user account in Supabase")
        print("   3. Your Supabase credentials are correct")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python get_jwt_token.py <email> <password>")
        print("\nExample:")
        print("  python get_jwt_token.py user@example.com mypassword123")
        sys.exit(1)
    
    email = sys.argv[1]
    password = sys.argv[2]
    
    get_jwt_token(email, password)



