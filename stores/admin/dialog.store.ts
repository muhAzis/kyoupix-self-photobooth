import React from "react";
import { create } from "zustand";
import { T_Button } from "@/components/ui/button";

export type T_DialogSize =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "6xl";

export type T_DynamicDialogOptions = {
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  content?: React.ReactNode;
  children?: React.ReactNode;
  size?: T_DialogSize;
  opener?: T_Button & { label?: string | React.ReactNode };
  closer?: T_Button & { label?: string | React.ReactNode };
  footer?: React.ReactNode;
  contentClassName?: string;
  footerClassName?: string;
  headerClassName?: string;
  showCloseButton?: boolean;
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
};

interface DialogState {
  isOpen: boolean;
  options: T_DynamicDialogOptions | null;
  openDialog: (options: T_DynamicDialogOptions) => void;
  closeDialog: () => void;
  updateDialog: (partialOptions: Partial<T_DynamicDialogOptions>) => void;
}

export const useDialogStore = create<DialogState>((set, get) => ({
  isOpen: false,
  options: null,
  openDialog: (options) => {
    set({
      isOpen: true,
      options,
    });
  },
  closeDialog: () => {
    const currentOptions = get().options;
    currentOptions?.onClose?.();
    set({
      isOpen: false,
      options: null,
    });
  },
  updateDialog: (partialOptions) => {
    const currentOptions = get().options;
    if (!currentOptions) return;
    set({
      options: {
        ...currentOptions,
        ...partialOptions,
      },
    });
  },
}));

/**
 * Membuka dynamic dialog dari mana saja (baik di dalam maupun di luar React component).
 *
 * @example
 * openDialog({
 *   title: "Detail Kiosk",
 *   description: "Informasi detail perangkat kiosk.",
 *   content: <KioskDetailView />,
 *   size: "lg",
 * });
 */
export const openDialog = (options: T_DynamicDialogOptions) => {
  useDialogStore.getState().openDialog(options);
};

/**
 * Menutup dynamic dialog yang sedang aktif dari mana saja.
 */
export const closeDialog = () => {
  useDialogStore.getState().closeDialog();
};

/**
 * Mengupdate konfigurasi dialog yang sedang terbuka.
 */
export const updateDialog = (partialOptions: Partial<T_DynamicDialogOptions>) => {
  useDialogStore.getState().updateDialog(partialOptions);
};

/**
 * Hook untuk berinteraksi dengan dynamic dialog di dalam React component.
 */
export const useDialog = () => {
  const isOpen = useDialogStore((state) => state.isOpen);
  const options = useDialogStore((state) => state.options);

  return {
    isOpen,
    options,
    open: openDialog,
    close: closeDialog,
    update: updateDialog,
  };
};
