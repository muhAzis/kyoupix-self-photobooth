import React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button, T_Button } from "@/components/ui/button";
import { cn } from "cn";
import { Align } from "@base-ui/react/internals/useAnchorPositioning";

type T_PopoverCore = {
  children: React.ReactNode;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: T_Button;
  contentAlign?: Align;
}

const PopoverCore = ({ children, className, open, onOpenChange, trigger, contentAlign }: T_PopoverCore) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={<Button {...trigger} />} />
      <PopoverContent className={cn(className, "w-80")} align={contentAlign ?? "center"}>
        {children}
      </PopoverContent>
    </Popover>
  )
}

export default PopoverCore