import { cn } from "@/lib/utils";
import Icon, { T_IconList } from "../Icon"

export type T_IconBlock = {
  icon: T_IconList;
  size?: number;
  variant?: "default" | "primary" | "red" | "green" | "purple" | "orange" | "yellow" | "blue" | "pink" | "cyan" | "lime" | "indigo" | "violet" | "fuchsia" | "rose" | "teal" | "emerald" | "sky" | "amber" | "stone" | "zinc" | "neutral" | "gray" | "slate" | "twilight" | "almond" | "scarlet";
  isLight?: boolean;
  className?: string;
}

const IconBlock = ({ icon, size = 24, variant = "default", isLight = false, className }: T_IconBlock) => {
  const color = !isLight
  ? {
      default: "bg-taupe",
      primary: "bg-primary",
      twilight: "bg-twilight-500",
      almond: "bg-almond-500",
      scarlet: "bg-scarlet-500",
      red: "bg-red-500",
      green: "bg-green-500",
      purple: "bg-purple-500",
      orange: "bg-orange-500",
      yellow: "bg-yellow-500",
      blue: "bg-blue-500",
      pink: "bg-pink-500",
      cyan: "bg-cyan-500",
      lime: "bg-lime-500",
      indigo: "bg-indigo-500",
      violet: "bg-violet-500",
      fuchsia: "bg-fuchsia-500",
      rose: "bg-rose-500",
      teal: "bg-teal-500",
      emerald: "bg-emerald-500",
      sky: "bg-sky-500",
      amber: "bg-amber-500",
      stone: "bg-stone-500",
      zinc: "bg-zinc-500",
      neutral: "bg-neutral-500",
      gray: "bg-muted text-muted-foreground",
      slate: "bg-slate-500",
    }
  : {
      default: "bg-taupe/10 text-taupe",
      primary: "bg-primary/10 text-primary-500",
      twilight: "bg-twilight-500/10 text-twilight-500",
      almond: "bg-almond-500/10 text-almond-500",
      scarlet: "bg-scarlet-500/10 text-scarlet-500",
      red: "bg-red-500/10 text-red-500",
      green: "bg-green-500/10 text-green-500",
      purple: "bg-purple-500/10 text-purple-500",
      orange: "bg-orange-500/10 text-orange-500",
      yellow: "bg-yellow-500/10 text-yellow-500",
      blue: "bg-blue-500/10 text-blue-500",
      pink: "bg-pink-500/10 text-pink-500",
      cyan: "bg-cyan-500/10 text-cyan-500",
      lime: "bg-lime-500/10 text-lime-500",
      indigo: "bg-indigo-500/10 text-indigo-500",
      violet: "bg-violet-500/10 text-violet-500",
      fuchsia: "bg-fuchsia-500/10 text-fuchsia-500",
      rose: "bg-rose-500/10 text-rose-500",
      teal: "bg-teal-500/10 text-teal-500",
      emerald: "bg-emerald-500/10 text-emerald-500",
      sky: "bg-sky-500/10 text-sky-500",
      amber: "bg-amber-500/10 text-amber-500",
      stone: "bg-stone-500/10 text-stone-500",
      zinc: "bg-zinc-500/10 text-zinc-500",
      neutral: "bg-neutral-500/10 text-neutral-500",
      gray: "bg-gray-500/10 text-gray-500",
      slate: "bg-slate-500/10 text-slate-500",
    }
  return (
    <div className={cn("grid p-3 text-white rounded-2xl place-items-center", color[variant], className)}>
      <Icon icon={icon} size={size} className={cn(icon === "LuLoaderCircle" && "animate-spin")} />
    </div>
  )
}

export default IconBlock