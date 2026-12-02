import { home } from "@/lib/content"
import { cn } from "@/lib/utils"
import styles from "./home.module.css"

/**
 * ID badge hanging on a lanyard from the top edge. The outer wrapper is moved by scroll, the inner
 * `.badge` by time (entrance drop, idle sway, hover swing), so the two never fight over transform.
 */
export function LanyardBadge({ pre = true }: { pre?: boolean }) {
  const { badge } = home
  return (
    <div data-el="badge" className={styles.badgeWrap}>
      <aside data-in="badge" aria-label="Cartão de apresentação" className={cn(styles.badge, pre && styles.pre)}>
        <svg className={styles.strap} viewBox="0 0 100 210" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="strap" x1="0" x2="1">
              <stop offset="0" stopColor="#d9d8d3" />
              <stop offset=".5" stopColor="#fbfaf7" />
              <stop offset="1" stopColor="#cfcdc7" />
            </linearGradient>
          </defs>
          <path d="M18 0h16l22 210h-12z" fill="url(#strap)" />
          <path d="M66 0h16L56 210H44z" fill="url(#strap)" opacity=".92" />
          <path d="M26 0l24 210M74 0L50 210" stroke="rgb(0 0 0 / .12)" strokeWidth=".6" fill="none" />
        </svg>
        <div className={styles.clip} aria-hidden="true" />
        <div className={styles.sleeve}>
          <div className={styles.card}>
            <h2>
              {badge.title[0]}
              <br />
              {badge.title[1]}
            </h2>
            <span className={styles.year}>{badge.year}</span>
            <p className={styles.role}>{badge.role}</p>
            <div className={styles.photo} aria-hidden="true">
              GV
            </div>
            {badge.rows.map(([label, value]) => (
              <p key={label} className={styles.row}>
                <span>{label}</span>
                <b translate={label === "NOME" ? "no" : undefined}>{value}</b>
              </p>
            ))}
          </div>
        </div>
        <span data-el="badge-hit" className={styles.badgeHit} aria-hidden="true" />
      </aside>
    </div>
  )
}
