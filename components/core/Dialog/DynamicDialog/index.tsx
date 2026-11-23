"use client";

import React from "react";
import DialogCore from "../index";
import { useDialogStore, closeDialog } from "@/stores/admin/dialog.store";
import { cn } from "cn";

export const DynamicDialog: React.FC = () => {
  const isOpen = useDialogStore((state) => state.isOpen);
  const options = useDialogStore((state) => state.options);

  if (!isOpen || !options) {
    return null;
  }

  const {
    title,
    description,
    content,
    children,
    size,
    opener,
    closer,
    footer,
    contentClassName,
    footerClassName,
    headerClassName,
    showCloseButton,
    onOpenChange,
  } = options;

  return (
    <DialogCore
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          closeDialog();
        }
        onOpenChange?.(nextOpen);
      }}
      title={title}
      description={description}
      content={content ?? children}
      size={size}
      opener={opener}
      closer={closer}
      footer={footer}
      contentClassName={cn("admin-app", contentClassName)}
      footerClassName={cn("admin-app", footerClassName)}
      headerClassName={cn("admin-app", headerClassName)}
      showCloseButton={showCloseButton}
    />
  );
};

export default DynamicDialog;
