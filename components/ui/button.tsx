import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium outline-none select-none transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-expo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** The CTA. Accent fill — one per viewport. */
        /** Peach light under the cursor; the dark label stays fully legible on it. */
        primary: "spot bg-accent text-on-accent [--spot-color:rgb(255_214_186)] [--spot-size:110px] hover:shadow-[0_0_0_1px_rgb(255_106_26/0.5),0_10px_40px_-8px_rgb(255_106_26/0.6)]",
        /** Papaya light under the cursor, translucent so the white label reads through. */
        ghost: "spot border border-line-strong text-fg [--spot-color:rgb(255_106_26/0.42)] [--spot-size:120px] hover:border-accent/50",
        /** Text link with an underline that draws in on hover. */
        link: "rounded-none text-fg bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-[length:0%_1px] bg-[position:0_100%] transition-[background-size,color] duration-500 hover:bg-[length:100%_1px] active:scale-100",
      },
      size: {
        sm: "h-11 px-5 text-sm",
        md: "h-14 px-7 text-[0.9375rem]",
        lg: "h-16 px-9 text-base",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-spot={variant === "link" ? undefined : ""}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

/** Label that rolls up on hover: the copy below slides into place. Use inside Button. */
function RollLabel({ children }: { children: string }) {
  return (
    <span className="relative inline-flex overflow-hidden py-[0.15em] leading-[1.2]">
      <span className="block transition-transform duration-500 ease-expo group-hover/button:-translate-y-[130%] motion-reduce:transition-none">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-[0.15em] block translate-y-[130%] transition-transform duration-500 ease-expo group-hover/button:translate-y-0 motion-reduce:transition-none"
      >
        {children}
      </span>
    </span>
  )
}

export { Button, RollLabel, buttonVariants }
