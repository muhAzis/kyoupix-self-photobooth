"use client";

import React from "react";
import { Button, T_Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type T_DialogCore = {
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  content?: React.ReactNode;
  children?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl";
  opener?: T_Button & { label?: string | React.ReactNode };
  closer?: T_Button & { label?: string | React.ReactNode };
  footer?: React.ReactNode;
  contentClassName?: string;
  footerClassName?: string;
  headerClassName?: string;
  showCloseButton?: boolean;
};

const DialogCore = ({
  title,
  description,
  content,
  children,
  open,
  onOpenChange,
  size = "lg",
  opener,
  closer,
  footer,
  contentClassName,
  footerClassName,
  headerClassName,
  showCloseButton = true,
}: T_DialogCore) => {
  const getSize = () => {
    switch (size) {
      case "sm":
        return "sm:max-w-sm!";
      case "md":
        return "sm:max-w-sm! md:max-w-md!";
      case "lg":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg!";
      case "xl":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg! xl:max-w-xl!";
      case "2xl":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg! xl:max-w-xl! 2xl:max-w-2xl!";
      case "3xl":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg! xl:max-w-xl! 2xl:max-w-2xl! 3xl:max-w-3xl!";
      case "4xl":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg! xl:max-w-xl! 2xl:max-w-2xl! 3xl:max-w-3xl! 4xl:max-w-4xl!";
      case "5xl":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg! xl:max-w-xl! 2xl:max-w-2xl! 3xl:max-w-3xl! 4xl:max-w-4xl! 5xl:max-w-5xl!";
      case "6xl":
        return "sm:max-w-sm! md:max-w-md! lg:max-w-lg! xl:max-w-xl! 2xl:max-w-2xl! 3xl:max-w-3xl! 4xl:max-w-4xl! 5xl:max-w-5xl! 6xl:max-w-6xl!";
      default:
        return "";
    }
  };

  const renderedContent = content ?? children;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {opener ? (
        <DialogTrigger
          render={<Button {...opener}>{opener.label ?? "Open Dialog"}</Button>}
        />
      ) : null}
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn(
          getSize(),
          "flex flex-col w-full max-h-[85vh] px-8 py-6 overflow-hidden rounded-2xl",
          contentClassName
        )}
      >
        {title || description ? (
          <DialogHeader className={cn("gap-0", headerClassName)}>
            {title ? <DialogTitle className="text-xl font-bold">{title}</DialogTitle> : null}
            {description ? (
              <DialogDescription>{description}</DialogDescription>
            ) : null}
          </DialogHeader>
        ) : null}

        {renderedContent ? (
          <div className="px-1 overflow-auto scrollbar-none">
            {renderedContent}
          </div>
        ) : null}

        {footer || closer ? (
          <DialogFooter className={cn(footerClassName)}>
            {closer ? (
              <DialogClose
                render={
                  <Button variant="outline" {...closer}>
                    {closer.label ?? "Cancel"}
                  </Button>
                }
              />
            ) : null}
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default DialogCore;
export { DialogCore };
export { DynamicDialog } from "./DynamicDialog";
export {
  useDialogStore,
  openDialog,
  closeDialog,
  updateDialog,
  useDialog,
} from "@/stores/admin/dialog.store";
export type { T_DynamicDialogOptions, T_DialogSize } from "@/stores/admin/dialog.store";