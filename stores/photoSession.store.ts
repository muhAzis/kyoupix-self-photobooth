import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type T_Step = {
  title: string;
  desc: string;
  step: number;
}

interface T_PhotoSessionState {
  steps: T_Step[];
  currentStepIndex: number;
  
  nextStep: () => void;
  prevStep: () => void;

  imageCount: number;
  setImageCount: (count: number) => void;

  capturedImages: string[];
  setCapturedImages: (images: string[]) => void;
}

export const usePhotoSessionStore = create<T_PhotoSessionState>()(
  persist(
    (set, get) => ({
      steps: [
        { 
          step: 1,
          title: "Pilih layout kamu",
          desc: "Pilih paket - kamu selalu bisa ambil foto ulang nanti.",
        },
        { 
          step: 2,
          title: "Scan & bayar",
          desc: 'Selesaikan pembayaran untuk mulai sesi foto',
        },
        { 
          step: 3,
          title: "Sesi Foto",
          desc: "Pastikan pencahayaan terang untuk hasil terbaik.",
        },
        { 
          step: 4,
          title: "Edit fotomu",
          desc: "Pilih foto dan tap filter AI yang kamu suka.",
        },
        { 
          step: 5,
          title: "Sudah sesuai?",
          desc: "Hasil cetakmu nanti akan terlihat seperti ini.",
        },
      ],
      currentStepIndex: 0,

      nextStep: () => {
        const state = get();
        if (state.currentStepIndex < state.steps.length - 1) {
          set({ currentStepIndex: state.currentStepIndex + 1 });
        }
      },
      prevStep: () => {
        const state = get();
        if (state.currentStepIndex > 0) {
          set({ currentStepIndex: state.currentStepIndex - 1 });
        }
      },

      imageCount: 0,
      setImageCount: (count: number) => {
        set({ imageCount: count });
      },

      capturedImages: [],
      setCapturedImages: (images: string[]) => {
        set({ capturedImages: images });
      },
    }),
    {
      name: 'kyopix-photo-session',
    }
  )
);