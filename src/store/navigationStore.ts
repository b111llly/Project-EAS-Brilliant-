import { create } from 'zustand';
import type { DataSource, Stop } from '@/lib/types';

export type OptimizationPreference = 'shortest' | 'fastest' | 'eco' | 'balanced';

type NavigationStoreState = {
  stops: Stop[];
  dataSource: DataSource;
  preference: OptimizationPreference;
  fuelPricePerLiter: number;
  baseKmPerLiter: number;
  setStops: (stops: Stop[] | ((prev: Stop[]) => Stop[])) => void;
  setDataSource: (mode: DataSource) => void;
  setPreference: (pref: OptimizationPreference) => void;
  setFuelPricePerLiter: (price: number) => void;
  setBaseKmPerLiter: (kmPerL: number) => void;
};

// Shared memory antar tab (Peta Navigasi "/" dan Optimization Preferences "/optimize")
export const useNavigationStore = create<NavigationStoreState>((set) => ({
  stops: [],
  dataSource: 'online',
  preference: 'shortest',
  fuelPricePerLiter: 10000,
  baseKmPerLiter: 12,
  setStops: (updater) =>
    set((state) => ({
      stops: typeof updater === 'function' ? updater(state.stops) : updater,
    })),
  setDataSource: (dataSource) => set({ dataSource }),
  setPreference: (preference) => set({ preference }),
  setFuelPricePerLiter: (fuelPricePerLiter) => set({ fuelPricePerLiter }),
  setBaseKmPerLiter: (baseKmPerLiter) => set({ baseKmPerLiter }),
}));
