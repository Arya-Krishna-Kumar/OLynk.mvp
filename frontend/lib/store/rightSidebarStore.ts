// Right Sidebar State Management

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RightSidebarState {
  isCollapsed: boolean;
  width: number;
  isHydrated: boolean;
  toggle: () => void;
  setWidth: (width: number) => void;
  expand: () => void;
  collapse: () => void;
  setHydrated: () => void;
}

export const useRightSidebarStore = create<RightSidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      width: 320,
      isHydrated: false,
      
      toggle: () => set((state) => ({ 
        isCollapsed: !state.isCollapsed 
      })),
      
      setWidth: (width: number) => set({ width }),
      
      expand: () => set({ isCollapsed: false }),
      
      collapse: () => set({ isCollapsed: true }),
      
      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'right-sidebar-storage',
      partialize: (state) => ({ 
        isCollapsed: state.isCollapsed, 
        width: state.width 
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
