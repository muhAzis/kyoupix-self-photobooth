import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BoothState {
  boothId: string | null;
  name: string | null;
  setBoothData: (data: { boothId: string; name: string }) => void;
  clearBoothData: () => void;
}

export const useBoothStore = create<BoothState>()(
  persist(
    (set) => ({
      boothId: null,
      name: null,
      setBoothData: (data) => set({ boothId: data.boothId, name: data.name }),
      clearBoothData: () => set({ boothId: null, name: null }),
    }),
    {
      name: 'kyoupix-kiosk-storage', // Key di localStorage
    }
  )
);