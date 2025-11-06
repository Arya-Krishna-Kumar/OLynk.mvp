'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize auth from localStorage on client side only
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      try {
        const parsedState = JSON.parse(stored).state || {};
        if (parsedState.token && parsedState.isAuthenticated) {
          useAuthStore.setState({
            user: parsedState.user,
            token: parsedState.token,
            isAuthenticated: parsedState.isAuthenticated,
            isLoading: false,
          });
          setIsInitialized(true);
          return;
        }
      } catch (e) {
        // Continue if parsing fails
      }
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      if (isAuthenticated) {
        // User is authenticated, go to new chat
        router.push('/chat?new=true');
      } else {
        // User not authenticated, go to login
        router.push('/login');
      }
    }
  }, [isAuthenticated, isInitialized, router]);

  // Show loading while checking auth status
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <div className="text-lg text-muted-foreground">Loading OLynk AI...</div>
      </div>
    </div>
  );
}
