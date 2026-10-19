import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface KioskSystemState {
  isPaired: boolean;
  sequence: number;
  
  setPaired: (status: boolean, initialSeq: number) => void;
  updateSequence: (newSeq: number) => void;
  forceUnpair: () => void;
}

export const useKioskSystemStore = create<KioskSystemState>()(
  persist(
    (set) => ({
      isPaired: false,
      sequence: 0,

      setPaired: (status, initialSeq) => set({ isPaired: status, sequence: initialSeq }),
      
      updateSequence: (newSeq) => set({ sequence: newSeq }),
      
      forceUnpair: () => set({ isPaired: false, sequence: 0 }),
    }),
    {
      name: 'kyoupix-session-storage',
    }
  )
);