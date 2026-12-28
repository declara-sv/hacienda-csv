import { cn } from '#/lib/cn'
import type { HTMLAttributes, ReactNode } from 'react'

type Padding = 'none' | 'tile' | 'panel' | 'compact'

const paddingClass: Record<Padding, string> = {
  none: '',
  tile: 'p-4',
  panel: 'panel-pad',
  compact: 'px-4 py-3',
}

type PanelBorder = 'line' | 'accent' | 'warning' | 'danger'

const borderClass: Record<PanelBorder, string> = {
  line: 'border-line',
  accent: 'border-accent',
  warning: 'border-warning',
  danger: 'border-danger',
}

type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article'
  padding?: Padding
  border?: PanelBorder
  /** Raised shadow: sticky bars, dialogs, and error cards only. */
  elevated?: boolean
  children: ReactNode
}

/** Static content container: 16px radius, 1px border, no shadow. */
export function Panel({
  as: Comp = 'div',
  padding = 'panel',
  border = 'line',
  elevated = false,
  className,
  children,
  ...rest
}: PanelProps) {
  return (
    <Comp
      className={cn(
        'rounded-container border bg-surface-raised',
        borderClass[border],
        paddingClass[padding],
        elevated && 'shadow-raised',
        className,
      )}
      {...rest}
    >
      {children}
    </Comp>
  )
}

type PageStackProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

/** Vertical rhythm between the major blocks of a page. */
export function PageStack({ className, children, ...rest }: PageStackProps) {
  return (
    <div className={cn('flex flex-col gap-8', className)} {...rest}>
      {children}
    </div>
  )
}

type ListProps = HTMLAttributes<HTMLUListElement> & {
  /** Nested inside a padded panel: control radius, no fill of its own. */
  inset?: boolean
  children: ReactNode
}

/** Divided list of rows. Top-level lists are containers; nested lists inset. */
export function List({
  inset = false,
  className,
  children,
  ...rest
}: ListProps) {
  return (
    <ul
      className={cn(
        'divide-y divide-line overflow-hidden border border-line',
        inset ? 'rounded-control' : 'rounded-container bg-surface-raised',
        className,
      )}
      {...rest}
    >
      {children}
    </ul>
  )
}

/** Shared row padding for lists. */
export const rowPadClass = 'px-4 py-3'

type MetricTileProps = {
  label: string
  value: ReactNode
  detail?: ReactNode
  tone?: 'default' | 'warning' | 'danger'
  /** The line that states the problem. Only that line takes the tone color. */
  emphasis?: 'value' | 'detail'
}

const metricTones = {
  default: { border: 'border-line', text: '' },
  warning: { border: 'border-warning', text: 'text-warning' },
  danger: { border: 'border-danger', text: 'text-danger' },
}

/** Compact metric used in period status and review summaries. */
export function MetricTile({
  label,
  value,
  detail,
  tone = 'default',
  emphasis = 'detail',
}: MetricTileProps) {
  const { border, text } = metricTones[tone]
  return (
    <div
      className={cn(
        'rounded-container border bg-surface-raised px-4 py-3',
        border,
      )}
    >
      <dt className="text-ui text-ink-muted">{label}</dt>
      <dd
        className={cn(
          'mt-1 text-section font-semibold tabular-nums',
          (emphasis === 'value' && text) || 'text-ink',
        )}
      >
        {value}
      </dd>
      {detail ? (
        <dd
          className={cn(
            'mt-0.5 text-ui',
            emphasis === 'detail' && text
              ? cn('font-semibold', text)
              : 'text-ink-muted',
          )}
        >
          {detail}
        </dd>
      ) : null}
    </div>
  )
}
