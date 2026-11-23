import { Button } from "@/components/ui/button";
import Icon from "../Icon";
import { toast } from "@/components/ui/toast";
import { useEffect, useState } from "react";
import { cn } from "cn";

type T_CopyableProps = {
  title?: React.ReactNode;
  data: string;
  className?: string;
  asButton?: boolean;
  buttonCopyText?: string;
  buttonCopyTextWhileCopied?: string;
}

const Copyable = ({ title, data, className, asButton = false, buttonCopyText, buttonCopyTextWhileCopied }: T_CopyableProps) => {
  const [isCoppied, setIsCoppied] = useState<boolean>(false);
  
  useEffect(() => {
    if (isCoppied) {
      setTimeout(() => setIsCoppied(false), 1500);
    }
  }, [isCoppied])
  
  const handleCopy = async () => {
    try {
      // await copyToClipboard(data);
      await navigator.clipboard.writeText(data);
      setIsCoppied(true);
      
      toast.add({
        type: "success",
        title: "Copied!",
        description: `${title ?? "Text"} copied to clipboard`,
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed",
        description: `Failed to copy ${title ?? "text"} data`,
      });
    }
  }

  if (asButton) {
    return (
      <Button variant="outline" size="lg" onClick={handleCopy}>
        <Icon icon={isCoppied ? "CopyCheck" : "Copy"} />
        {isCoppied ? buttonCopyTextWhileCopied ?? "Copied!" : buttonCopyText ?? "Copy"}
      </Button>
    )
  }

  return (
    <div className={cn("flex w-full gap-4 items-center justify-between", className)}>
      <div className="overflow-hidden">
        {title && <p className="text-xs text-muted-foreground capitalize">{title}</p>}
        <p className="font-bold truncate">{data}</p>
      </div>

      <Button variant="ghost" size="icon-lg" onClick={handleCopy}>
        <Icon icon={isCoppied ? "CopyCheck" : "Copy"} />
      </Button>
    </div>
  );
}

export const copyToClipboard = async (data: any) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data));
    } catch (error) {
      console.error(error);
      throw new Error("Failed to copy to clipboard");
    }
  }

export default Copyable;