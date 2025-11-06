import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create a dummy client if credentials are missing (to prevent runtime errors)
// The actual auth operations will fail gracefully with helpful error messages
let supabaseClient;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase credentials not configured!');
  console.warn('Please add to frontend/.env.local:');
  console.warn('  NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co');
  console.warn('  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key');
  
  // Create a client with dummy values - this will fail on actual auth calls
  // but prevents the app from crashing on load
  supabaseClient = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key'
  );
} else {
  // Create Supabase client with proper configuration
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  });
  
  // Log configuration in development
  if (process.env.NODE_ENV === 'development') {
    console.log('✅ Supabase client initialized:', {
      url: supabaseUrl.substring(0, 30) + '...',
      hasKey: !!supabaseAnonKey && supabaseAnonKey.length > 0
    });
  }
}

export const supabase = supabaseClient;

