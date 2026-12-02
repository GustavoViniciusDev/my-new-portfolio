import { SHOW_TESTIMONIALS } from "@/lib/flags"

/** Real testimonials only. Renders nothing until SHOW_TESTIMONIALS is on and content exists. */
export function Testimonials() {
  if (!SHOW_TESTIMONIALS) return null
  return null
}
