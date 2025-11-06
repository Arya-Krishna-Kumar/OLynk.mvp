import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';

interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  account_id: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string, 
    password: string, 
    first_name?: string, 
    last_name?: string, 
    company_name?: string, 
    phone?: string,
    role?: string,
    website_url?: string,
    industry?: string,
    challenge?: string,
    source?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          // Validate inputs
          if (!email || !password) {
            throw new Error('Please fill in all fields');
          }

          if (!email.includes('@')) {
            throw new Error('Please enter a valid email address');
          }

          if (password.length < 6) {
            throw new Error('Password must be at least 6 characters');
          }

          // Use Supabase Auth to sign in
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) {
            // Provide more detailed error messages
            if (error.message.includes('Invalid API key') || error.message.includes('401')) {
              throw new Error('Invalid Supabase API key. Please check your NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and get the correct anon key from Supabase Dashboard → Settings → API.');
            }
            if (error.message.includes('Failed to fetch') || error.message.includes('Network')) {
              throw new Error('Unable to connect to authentication service. Please check your internet connection and Supabase configuration.');
            }
            throw new Error(error.message || 'Login failed');
          }

          if (!data.session || !data.user) {
            throw new Error('Login failed - no session created');
          }

          // Extract user metadata
          const userMetadata = data.user.user_metadata || {};
          
          // Store token in localStorage for API client compatibility
          if (typeof window !== 'undefined') {
            localStorage.setItem('access_token', data.session.access_token);
          }

          // Update state with user data
          set({
            user: {
              id: data.user.id,
              email: data.user.email || email,
              first_name: userMetadata.first_name || '',
              last_name: userMetadata.last_name || '',
              role: userMetadata.role || 'user',
              account_id: userMetadata.account_id || 1,
            },
            token: data.session.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (
        email: string, 
        password: string, 
        first_name?: string, 
        last_name?: string, 
        company_name?: string, 
        phone?: string,
        role?: string,
        website_url?: string,
        industry?: string,
        challenge?: string,
        source?: string
      ) => {
        set({ isLoading: true });
        try {
          // Validate inputs
          if (!email || !password) {
            throw new Error('Please fill in all fields');
          }

          if (!email.includes('@')) {
            throw new Error('Please enter a valid email address');
          }

          if (password.length < 6) {
            throw new Error('Password must be at least 6 characters');
          }

          // Check if registration is allowed (test users only)
          const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
          try {
            const checkResponse = await fetch(`${API_URL}/api/waitlist/check`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email,
                first_name,
                last_name,
                company_name,
                phone,
                role,
                website_url,
                industry,
                challenge,
                source,
              }),
            });

            const checkResult = await checkResponse.json();

            if (!checkResult.allowed) {
              // Registration not allowed - show coming soon message
              set({ isLoading: false });
              throw new Error(checkResult.message || "We're currently in closed beta. We've added you to our waitlist and will notify you when we're ready!");
            }
          } catch (checkError) {
            // If waitlist check fails, still try to block registration
            // (safer to block than allow)
            if (checkError instanceof Error && checkError.message.includes('closed beta')) {
              throw checkError;
            }
            // If it's a network error, log but continue (might be local dev)
            console.warn('Waitlist check failed, proceeding with registration:', checkError);
          }

          // Use Supabase Auth to sign up
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                first_name: first_name || email.split('@')[0],
                last_name: last_name || 'User',
                role: 'user',
                account_id: 1,
              },
            },
          });

          if (error) {
            // Provide more detailed error messages
            if (error.message.includes('Invalid API key') || error.message.includes('401')) {
              throw new Error('Invalid Supabase API key. Please check your NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and get the correct anon key from Supabase Dashboard → Settings → API.');
            }
            if (error.message.includes('Failed to fetch') || error.message.includes('Network')) {
              throw new Error('Unable to connect to authentication service. Please check your internet connection and try again.');
            }
            throw new Error(error.message || 'Registration failed');
          }

          if (!data.user) {
            throw new Error('Registration failed - user not created');
          }

          // If email confirmation is required, Supabase will send an email
          // For now, we'll sign them in automatically if session exists
          if (data.session) {
            // Store token in localStorage for API client compatibility
            if (typeof window !== 'undefined') {
              localStorage.setItem('access_token', data.session.access_token);
            }

            const userMetadata = data.user.user_metadata || {};

            set({
              user: {
                id: data.user.id,
                email: data.user.email || email,
                first_name: userMetadata.first_name || first_name || email.split('@')[0],
                last_name: userMetadata.last_name || last_name || 'User',
                role: userMetadata.role || 'user',
                account_id: userMetadata.account_id || 1,
              },
              token: data.session.access_token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            // Email confirmation required
            set({
              isLoading: false,
            });
            throw new Error('Please check your email to confirm your account');
          }
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          // Sign out from Supabase
          await supabase.auth.signOut();
        } catch (error) {
          console.error('Logout error:', error);
        }

        // Clear token from localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
        }

        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      checkAuth: async () => {
        try {
          // Check current session with Supabase
          const { data: { session }, error } = await supabase.auth.getSession();

          if (error || !session || !session.user) {
            // No valid session
            if (typeof window !== 'undefined') {
              localStorage.removeItem('access_token');
            }
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
            return;
          }

          // Valid session exists
          const userMetadata = session.user.user_metadata || {};

          // Store token in localStorage for API client compatibility
          if (typeof window !== 'undefined') {
            localStorage.setItem('access_token', session.access_token);
          }

          // Update state with user data
          set({
            user: {
              id: session.user.id,
              email: session.user.email || '',
              first_name: userMetadata.first_name || '',
              last_name: userMetadata.last_name || '',
              role: userMetadata.role || 'user',
              account_id: userMetadata.account_id || 1,
            },
            token: session.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          // Network error or invalid session
          console.error('Auth check failed:', error);
          if (typeof window !== 'undefined') {
            localStorage.removeItem('access_token');
          }
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      updateUser: (userData: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({
            user: { ...user, ...userData },
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
