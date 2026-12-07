import type { ReactNode } from 'react'

type Variant = 'primary' | 'outline' | 'ghost'

const STYLES: Record<Variant, string> = {
  primary: 'bg-blue text-white border-blue hover:bg-[#4a3bc4]',
  outline: 'bg-white text-blue border-blue hover:bg-blue-soft',
  ghost: 'bg-white text-ink border-line hover:border-blue hover:text-blue',
}

/** The site's button: mono, uppercase, square corners. */
export default function Button({
  children,
  onClick,
  variant = 'outline',
  active = false,
}: {
  children: ReactNode
  onClick: () => void
  variant?: Variant
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`label rounded-full border px-4 py-2.5 transition-all active:scale-95 ${active ? STYLES.primary : STYLES[variant]}`}
    >
      {children}
    </button>
  )
}
