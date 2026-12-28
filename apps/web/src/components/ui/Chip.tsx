import { cn } from '#/lib/cn'
import { Icon } from './Icon'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type ChipTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

const tones: Record<ChipTone, string> = {
  neutral: 'bg-surface-sunken text-ink-muted',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
}

type ChipProps = {
  tone?: ChipTone
  /** md: 28px status chip. sm: 20px tag inside dense table cells. */
  size?: 'md' | 'sm'
  icon?: LucideIcon
  spin?: boolean
  children: ReactNode
}

/** Status pill. Reads as a label, never as a button: no border, no hover. */
export function Chip({
  tone = 'neutral',
  size = 'md',
  icon,
  spin = false,
  children,
}: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full text-meta font-semibold',
        size === 'md' ? 'h-7 px-3' : 'h-5 px-2',
        tones[tone],
      )}
    >
      {icon ? (
        <Icon
          as={icon}
          kind="chip"
          className={spin ? 'animate-spin' : undefined}
        />
      ) : null}
      {children}
    </span>
  )
}
