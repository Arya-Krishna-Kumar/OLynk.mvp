"""
Auth Service - Wrapper around Supabase Auth
This service abstracts authentication so we can swap Supabase for plain Postgres later
without changing the rest of the application.
"""
from typing import Optional, Dict, Any
from supabase import Client
from database import supabase
import os
from datetime import datetime


class AuthService:
    """
    Wrapper around Supabase Auth that provides tenant-aware authentication.
    All backend code should use this service instead of directly calling Supabase.
    """
    
    def __init__(self, supabase_client: Optional[Client] = None):
        """
        Initialize auth service with Supabase client.
        
        Args:
            supabase_client: Optional Supabase client. If None, uses global client.
        """
        self.client = supabase_client or supabase
        if not self.client:
            raise ValueError("Supabase client not initialized")
    
    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Verify JWT token and return user information.
        
        Args:
            token: JWT access token
            
        Returns:
            User dictionary with id, email, tenant_id, etc. or None if invalid
        """
        try:
            # Create a temporary client with the token to verify it
            from supabase import create_client
            temp_client = create_client(
                os.getenv("SUPABASE_URL"),
                os.getenv("SUPABASE_KEY")
            )
            
            # Get user from token
            auth_response = temp_client.auth.get_user(token)
            
            if not auth_response.user:
                return None
            
            user = auth_response.user
            
            # Get tenant_id from profiles table
            tenant_id = self.get_user_tenant_id(user.id)
            
            # Get user metadata
            user_metadata = user.user_metadata or {}
            
            return {
                "id": user.id,
                "email": user.email,
                "tenant_id": tenant_id,
                "first_name": user_metadata.get("first_name"),
                "last_name": user_metadata.get("last_name"),
                "role": user_metadata.get("role", "user"),
            }
        except Exception as e:
            print(f"Auth verification error: {e}")
            return None
    
    def get_user_tenant_id(self, user_id: str) -> Optional[str]:
        """
        Get tenant_id for a user from profiles table.
        This is the key method that ensures tenant isolation.
        
        Args:
            user_id: Supabase auth user ID
            
        Returns:
            tenant_id UUID string or None if not found
        """
        try:
            result = self.client.table("profiles").select("tenant_id").eq("id", user_id).execute()
            
            if result.data and len(result.data) > 0:
                return result.data[0].get("tenant_id")
            
            return None
        except Exception as e:
            print(f"Error getting tenant_id for user {user_id}: {e}")
            return None
    
    def get_current_tenant_id(self, token: str) -> Optional[str]:
        """
        Get current tenant_id from token.
        This is the main method used by backend APIs.
        
        Args:
            token: JWT access token
            
        Returns:
            tenant_id UUID string or None if invalid token
        """
        user = self.verify_token(token)
        if user:
            return user.get("tenant_id")
        return None
    
    def create_profile(self, user_id: str, email: str, tenant_id: str, **kwargs) -> bool:
        """
        Create a profile for a new user.
        
        Args:
            user_id: Supabase auth user ID
            email: User email
            tenant_id: Tenant ID to assign user to
            **kwargs: Additional profile fields (first_name, last_name, role, etc.)
            
        Returns:
            True if successful, False otherwise
        """
        try:
            profile_data = {
                "id": user_id,
                "email": email,
                "tenant_id": tenant_id,
                "first_name": kwargs.get("first_name"),
                "last_name": kwargs.get("last_name"),
                "role": kwargs.get("role", "user"),
                "metadata": kwargs.get("metadata", {})
            }
            
            # Remove None values
            profile_data = {k: v for k, v in profile_data.items() if v is not None}
            
            self.client.table("profiles").insert(profile_data).execute()
            return True
        except Exception as e:
            print(f"Error creating profile: {e}")
            return False
    
    def update_profile(self, user_id: str, **kwargs) -> bool:
        """
        Update user profile.
        
        Args:
            user_id: Supabase auth user ID
            **kwargs: Fields to update
            
        Returns:
            True if successful, False otherwise
        """
        try:
            self.client.table("profiles").update(kwargs).eq("id", user_id).execute()
            return True
        except Exception as e:
            print(f"Error updating profile: {e}")
            return False
    
    def get_user_profile(self, user_id: str) -> Optional[Dict[str, Any]]:
        """
        Get full user profile including tenant_id.
        
        Args:
            user_id: Supabase auth user ID
            
        Returns:
            Profile dictionary or None if not found
        """
        try:
            result = self.client.table("profiles").select("*").eq("id", user_id).execute()
            
            if result.data and len(result.data) > 0:
                return result.data[0]
            
            return None
        except Exception as e:
            print(f"Error getting profile: {e}")
            return None


# Global instance
_auth_service: Optional[AuthService] = None


def get_auth_service() -> AuthService:
    """
    Get global auth service instance.
    
    Returns:
        AuthService instance
    """
    global _auth_service
    if _auth_service is None:
        _auth_service = AuthService()
    return _auth_service

