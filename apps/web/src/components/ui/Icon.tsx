import { cn } from '#/lib/cn'
import type { LucideIcon } from 'lucide-react'

type IconKind = 'control' | 'chip' | 'decorative' | 'feature'

const kinds: Record<IconKind, { size: string; strokeWidth: number }> = {
  control: { size: 'size-4', strokeWidth: 2 },
  chip: { size: 'size-3.5', strokeWidth: 2 },
  decorative: { size: 'size-4', strokeWidth: 1.75 },
  feature: { size: 'size-5', strokeWidth: 1.75 },
}

type IconProps = {
  as: LucideIcon
  kind?: IconKind
  className?: string
}

/** The only place that sets icon size and stroke. Always hidden from readers. */
export function Icon({ as: Glyph, kind = 'control', className }: IconProps) {
  const { size, strokeWidth } = kinds[kind]
  return (
    <Glyph
      className={cn('shrink-0', size, className)}
      strokeWidth={strokeWidth}
      aria-hidden
    />
  )
}

type IconWellProps = {
  icon: LucideIcon
  tone?: 'accent' | 'danger' | 'inverse'
  /** md: 44px for empty and error states. sm: 32px beside a line of text. */
  size?: 'md' | 'sm'
}

const wellTones: Record<NonNullable<IconWellProps['tone']>, string> = {
  accent: 'bg-accent-soft text-accent',
  danger: 'bg-danger-soft text-danger',
  inverse: 'bg-accent-ink/12 text-accent-ink',
}

export function IconWell({
  icon,
  tone = 'accent',
  size = 'md',
}: IconWellProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control',
        size === 'md' ? 'size-11' : 'size-8',
        wellTones[tone],
      )}
    >
      <Icon as={icon} kind={size === 'md' ? 'feature' : 'decorative'} />
    </span>
  )
}
