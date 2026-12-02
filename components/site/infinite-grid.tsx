/**
 * Page backdrop: a perspective floor grid that scrolls toward the viewer forever.
 * CSS only (one transform animation, composited), fixed behind every section; frozen under reduced motion.
 */
export function InfiniteGrid() {
  return (
    <div aria-hidden="true" className="infinite-grid">
      <div className="infinite-grid__floor" />
      <div className="infinite-grid__glow" />
    </div>
  )
}
