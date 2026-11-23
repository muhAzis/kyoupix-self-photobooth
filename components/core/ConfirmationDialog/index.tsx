"use client";

import React, { useState } from "react";
import { Button, T_Button } from "@/components/ui/button";
import Icon, { T_IconList } from "@/components/core/Icon";
import { openDialog, closeDialog, T_DialogSize } from "@/components/core/Dialog";
import { cn } from "@/lib/utils";

export type T_ConfirmationTone = "danger" | "warning" | "info" | "question";

export type T_ConfirmationDialogOptions = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  content?: React.ReactNode;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  confirmVariant?: T_Button["variant"];
  cancelVariant?: T_Button["variant"];
  tone?: T_ConfirmationTone;
  icon?: T_IconList | React.ReactNode;
  size?: T_DialogSize;
  showCloseButton?: boolean;
  onConfirm?: () => Promise<void> | void;
  onCancel?: () => void;
};

interface ConfirmationDialogContentProps extends T_ConfirmationDialogOptions {
  onConfirmClick: () => void;
  onCancelClick: () => void;
  isLoading: boolean;
}

const DEFAULT_TONE_CONFIG: Record<
  T_ConfirmationTone,
  {
    icon: T_IconList;
    iconBgClass: string;
    iconColorClass: string;
    defaultConfirmVariant: T_Button["variant"];
  }
> = {
  danger: {
    icon: "LuTrash2",
    iconBgClass: "bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/20",
    iconColorClass: "text-red-600 dark:text-red-400",
    defaultConfirmVariant: "danger",
  },
  warning: {
    icon: "LuTriangleAlert",
    iconBgClass: "bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconColorClass: "text-amber-600 dark:text-amber-400",
    defaultConfirmVariant: "default",
  },
  info: {
    icon: "LuInfo",
    iconBgClass: "bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 border-sky-500/20",
    iconColorClass: "text-sky-600 dark:text-sky-400",
    defaultConfirmVariant: "default",
  },
  question: {
    icon: "LuCircleHelp",
    iconBgClass: "bg-twilight-500/10 dark:bg-twilight-500/20 text-twilight-600 dark:text-twilight-400 border-twilight-500/20",
    iconColorClass: "text-twilight-600 dark:text-twilight-400",
    defaultConfirmVariant: "default",
  },
};

export const ConfirmationDialogContent: React.FC<ConfirmationDialogContentProps> = ({
  title = "Confirmation",
  description,
  content,
  confirmText = "Yes, Continue",
  cancelText = "Cancel",
  confirmVariant,
  cancelVariant = "outline",
  tone = "question",
  icon,
  onConfirmClick,
  onCancelClick,
  isLoading,
}) => {
  const toneConfig = DEFAULT_TONE_CONFIG[tone] || DEFAULT_TONE_CONFIG.question;
  const resolvedConfirmVariant =
    confirmVariant ?? toneConfig.defaultConfirmVariant;

  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      return icon;
    }
    const iconName = (typeof icon === "string" ? icon : toneConfig.icon) as T_IconList;
    return <Icon icon={iconName} size={28} className={toneConfig.iconColorClass} />;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-4">
        {/* <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-2xl border shadow-sm",
            toneConfig.iconBgClass
          )}
        >
          {renderIcon()}
        </div> */}
        <div className="flex flex-col gap-1.5 flex-1 pt-0.5">
          {title ? (
            <h3 className="text-lg font-bold text-foreground leading-snug">
              {title}
            </h3>
          ) : null}
          {description ? (
            <div className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </div>
          ) : null}
        </div>
      </div>

      {content ? (
        <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm text-foreground">
          {content}
        </div>
      ) : null}

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
        <Button
          type="button"
          variant={cancelVariant}
          disabled={isLoading}
          onClick={onCancelClick}
          // className="w-full sm:w-auto min-w-24 rounded-full"
          size="md"
          >
          {cancelText}
        </Button>
        <Button
          type="button"
          variant={resolvedConfirmVariant}
          disabled={isLoading}
          onClick={onConfirmClick}
          // className="w-full sm:w-auto min-w-28 rounded-full font-medium"
          size="md"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Memproses...</span>
            </span>
          ) : (
            confirmText
          )}
        </Button>
      </div>
    </div>
  );
};

/**
 * Membuka confirmation dialog standar yang bisa diakses dari mana saja.
 * Mengembalikan Promise<boolean>:
 * - me-resolve `true` jika user menekan tombol Yes/Confirm.
 * - me-resolve `false` jika user menekan tombol No/Batal atau menutup dialog.
 *
 * @example
 * // Penggunaan dengan async/await:
 * const isConfirmed = await confirmDialog({
 *   title: "Hapus Tenant?",
 *   description: "Semua data bisnis dan kiosk akan dinonaktifkan.",
 *   tone: "danger",
 *   confirmText: "Hapus",
 *   cancelText: "Batal",
 * });
 * if (isConfirmed) {
 *   // Lakukan penghapusan
 * }
 *
 * @example
 * // Penggunaan dengan callback onConfirm:
 * confirmDialog({
 *   title: "Pause Kiosk",
 *   description: "Kiosk akan dihentikan sementara.",
 *   tone: "warning",
 *   onConfirm: async () => {
 *     await api.pauseKiosk();
 *   },
 * });
 */
export const confirmDialog = (
  options: T_ConfirmationDialogOptions = {}
): Promise<boolean> => {
  return new Promise<boolean>((resolve) => {
    let resolved = false;

    const handleResolve = (result: boolean) => {
      if (!resolved) {
        resolved = true;
        resolve(result);
      }
    };

    const ConfirmationWrapper: React.FC = () => {
      const [isLoading, setIsLoading] = useState(false);

      const handleConfirm = async () => {
        try {
          if (options.onConfirm) {
            setIsLoading(true);
            await options.onConfirm();
          }
          handleResolve(true);
          closeDialog();
        } catch (error) {
          console.error("Error executing onConfirm in ConfirmationDialog:", error);
          setIsLoading(false);
        }
      };

      const handleCancel = () => {
        options.onCancel?.();
        handleResolve(false);
        closeDialog();
      };

      return (
        <ConfirmationDialogContent
          {...options}
          isLoading={isLoading}
          onConfirmClick={handleConfirm}
          onCancelClick={handleCancel}
        />
      );
    };

    openDialog({
      size: options.size ?? "md",
      showCloseButton: options.showCloseButton ?? true,
      contentClassName: "",
      content: <ConfirmationWrapper />,
      onClose: () => {
        // Jika dialog tertutup dari backdrop / tombol X
        handleResolve(false);
      },
    });
  });
};

export default confirmDialog;
