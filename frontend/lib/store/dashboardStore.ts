import { create } from 'zustand';

interface DashboardState {
  dateRange: { start: Date; end: Date };
  refreshInterval: number;
  setDateRange: (range: { start: Date; end: Date }) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  },
  refreshInterval: 30000,
  setDateRange: (range) => set({ dateRange: range }),
}));
