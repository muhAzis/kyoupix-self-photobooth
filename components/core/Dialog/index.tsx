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
  title: string | React.ReactNode;
  description: string | React.ReactNode;
  content: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl";
  opener?: T_Button & {label?: string | React.ReactNode};
  closer?: T_Button & {label?: string | React.ReactNode};
  footer?: React.ReactNode;
  contentClassName?: string;
  footerClassName?: string;
  headerClassName?: string;
}

const DialogCore = ({
  title,
  description,
  content,
  open,
  onOpenChange,
  size,
  opener,
  closer,
  footer,
  contentClassName,
  footerClassName,
  headerClassName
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
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {opener
      ? <DialogTrigger render={<Button {...opener}>{opener.label ?? "Open Dialog"}</Button>} />
      : null}
      <DialogContent className={cn(getSize(), "flex flex-col w-full max-h-[80vh] overflow-hidden", contentClassName)}>
        <DialogHeader className={cn(headerClassName)}>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription>
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto overflow-x-visible! scrollbar-none">
          {content}
        </div>
        {footer
        ? <DialogFooter className={cn(footerClassName)}>
            {closer
            ? <DialogClose render={<Button {...closer}>{closer.label ?? "Cancel"}</Button>} />
            : null}
            {footer}
          </DialogFooter>
        : null}
      </DialogContent>
    </Dialog>
  )
}

export default DialogCore