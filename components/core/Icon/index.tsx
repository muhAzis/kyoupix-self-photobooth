import { cn } from "cn";
import * as LucideIcons from "lucide-react";
import { icons, type LucideIcon, type LucideProps } from "lucide-react";

export type T_LucideIconName = keyof typeof icons;
export type T_IconList = T_LucideIconName | `Lu${T_LucideIconName}` | (string & {});

type T_Icon = {
  icon: T_IconList;
  className?: string;
  size?: number | string;
  onClick?: () => void;
  buttonVariant?: "primary" | "secondary" | "ghost" | "destructive" | "outline" | "blue" | "emerald";
  disabled?: boolean;
} & Omit<LucideProps, "ref" | "size">;

const Icon = ({
  icon,
  className,
  size = 16,
  onClick,
  buttonVariant = "secondary",
  disabled,
  ...props
}: T_Icon) => {
  const buttonIconMap = {
    primary: cn("text-primary hover:text-primary-500/50", disabled ? "text-primary-200! dark:text-primary-500/30" : ""),
    secondary: cn("text-dark-400 hover:text-dark-400/50", disabled ? "text-dark-200! dark:text-dark-500/30" : ""),
    ghost: cn("text-dark-100 hover:text-dark-100/50", disabled ? "text-dark-200! dark:text-dark-500/30" : ""),
    destructive: cn("text-red-500 hover:text-red-500/50", disabled ? "text-red-200! dark:text-red-500/30" : ""),
    outline: cn("text-dark-100 hover:text-dark-100/50", disabled ? "text-dark-200! dark:text-dark-500/30" : ""),
    blue: cn("text-blue-500 hover:text-blue-500/50", disabled ? "text-blue-200! dark:text-blue-500/30" : ""),
    emerald: cn("text-emerald-500 hover:text-emerald-500/50", disabled ? "text-emerald-200! dark:text-emerald-500/30" : ""),
  };

  const normalizedName = (icon.startsWith("Lu") ? icon.slice(2) : icon) as keyof typeof icons;
  const LucideComponent =
    (icons as Record<string, LucideIcon | undefined>)[normalizedName] ??
    (LucideIcons as Record<string, any>)[normalizedName] ??
    (LucideIcons as Record<string, any>)[icon];

  if (!LucideComponent) {
    return null;
  }

  return (
    <LucideComponent
      size={size}
      className={cn(
        className,
        !disabled && onClick ? "hover:cursor-pointer" : "",
        onClick && buttonVariant ? buttonIconMap[buttonVariant] : ""
      )}
      onClick={disabled ? undefined : onClick}
      {...props}
    />
  );
};

export default Icon;