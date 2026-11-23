import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-2 overflow-hidden rounded-4xl border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        blur: "px-4 py-2 text-muted-foreground font-pixel uppercase tracking-widest bg-foreground/1 border backdrop-blur-lg",
        blur_bright: "px-4 py-2 text-foreground font-pixel uppercase tracking-widest bg-foreground/1 border backdrop-blur-lg",
        kiosk: "px-3 py-1 text-sm bg-background/40 border backdrop-blur-lg",
        kiosk_primary: "px-3 py-1 text-sm text-primary bg-twilight-500 border backdrop-blur-lg",
        admin_primary: "px-3 py-1 text-sm text-foreground bg-background",
        admin_secondary: "px-2 py-1 text-sm text-foreground bg-background border-none",
        twilight_soft: "px-3 py-1 text-sm text-twilight-500 font-bold border-none bg-twilight-500/10",
      },
      color: {
        twilight: "text-twilight-500 bg-twilight-500/10",
        teal: "text-teal-500 bg-teal-500/10",
        almond: "text-almond-500 bg-almond-500/10",
        scarlet: "text-scarlet-500 bg-scarlet-500/10",
        amber: "text-amber-500 bg-amber-500/10",
        beige: "text-beige-500 bg-beige-500/10",
        fuchsia: "text-fuchsia-500 bg-fuchsia-500/10",
        rose: "text-rose-500 bg-rose-500/10",
        lime: "text-lime-500 bg-lime-500/10",
        orange: "text-orange-500 bg-orange-500/10",
        cyan: "text-cyan-500 bg-cyan-500/10",
        violet: "text-violet-500 bg-violet-500/10",
        yellow: "text-yellow-500 bg-yellow-500/10",
        indigo: "text-indigo-500 bg-indigo-500/10",
        sky: "text-sky-500 bg-sky-500/10",
        slate: "text-slate-500 bg-slate-500/10",
        stone: "text-stone-500 bg-stone-500/10",
        neutral: "text-neutral-500 bg-neutral-500/10",
        pink: "text-pink-500 bg-pink-500/10",
        emerald: "text-emerald-500 bg-emerald-500/10",
        purple: "text-purple-500 bg-purple-500/10",
      }
    },
    defaultVariants: {
      variant: "default",
      color: "twilight",
    },
  }
)

function Badge({
  className,
  variant = "default",
  color = "twilight",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, color }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
