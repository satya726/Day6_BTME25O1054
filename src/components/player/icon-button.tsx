import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  active?: boolean;
  size?: "sm" | "md" | "lg";
  tone?: "ghost" | "solid";
};

const sizes = { sm: "size-9", md: "size-11", lg: "size-14" } as const;

/** Round icon button used for every player control. */
export const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { label, active = false, size = "md", tone = "ghost", className, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-40",
        sizes[size],
        tone === "solid"
          ? "bg-gradient-primary text-primary-foreground shadow-glow hover:scale-105 hover:brightness-110"
          : active
            ? "bg-primary/15 text-primary hover:bg-primary/25"
            : "text-muted-foreground hover:bg-accent hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
