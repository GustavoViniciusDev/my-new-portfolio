import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teach tailwind-merge the custom @theme scales so `text-lead` is a font size (not a color)
// and `rounded-card` a radius; otherwise conflicting classes survive side by side.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["hero", "display", "title", "lead", "body", "label"],
      radius: ["card", "slab"],
      spacing: ["gutter"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
