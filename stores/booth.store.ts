import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type BoothLicenseType = 'LITE' | 'PRO';
type BoothStatus = 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';
interface BoothState {
  // --- Identitas & Tampilan ---
  boothId: string | null;
  pairCode: string | null;
  name: string | null;
  location: string | null;
  licenseType: BoothLicenseType | null;
  
  // --- Status Sistem & Keamanan ---
  status: BoothStatus | null;
  isPaired: boolean;
  sequence: number;
  cameraId: string | null;
  
  // --- Actions ---
  setPairedBooth: (data: { 
    boothId: string; 
    pairCode: string;
    name: string | null; 
    location: string | null; 
    licenseType: BoothLicenseType;
    status: BoothStatus;
    sequence: number;
  }) => void;

  setCamera: (data: { cameraId: string | null }) => void;
  
  updateSequence: (newSeq: number) => void;
  
  // Action baru: jika admin mengubah status Kiosk menjadi Maintenance via Dashboard
  updateStatus: (newStatus: BoothStatus) => void;
  
  forceUnpair: () => void;
}

export const useBoothStore = create<BoothState>()(
  persist(
    (set) => ({
      boothId: null,
      pairCode: null,
      name: null,
      location: null,
      licenseType: null,
      status: null,
      isPaired: false,
      sequence: 0,
      cameraId: null,

      setPairedBooth: (data) => set({ 
        boothId: data.boothId,
        pairCode: data.pairCode,
        name: data.name,
        location: data.location,
        licenseType: data.licenseType,
        status: data.status,
        isPaired: true, 
        sequence: data.sequence,
      }),

      setCamera: (data) => set({
        cameraId: data.cameraId,
      }),
      
      updateSequence: (newSeq) => set({ sequence: newSeq }),
      
      updateStatus: (newStatus) => set({ status: newStatus }),
      
      forceUnpair: () => set({ 
        boothId: null,
        pairCode: null,
        name: null,
        location: null,
        licenseType: null,
        status: null,
        isPaired: false, 
        sequence: 0,
        cameraId: null,
      }),
    }),
    {
      name: 'kyoupix-booth-storage',
    }
  )
);