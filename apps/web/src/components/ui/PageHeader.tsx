import { cn } from '#/lib/cn'
import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
}

export function PageHeader({
  title,
  description,
  meta,
  actions,
}: PageHeaderProps) {
  return (
    <header className="rise flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="font-title text-page font-semibold text-ink">{title}</h1>
        {meta ? <div className="text-ui text-ink-muted">{meta}</div> : null}
        {description ? (
          <p className="max-w-[60ch] text-body text-ink-muted">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  )
}

type SectionProps = {
  id?: string
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export function Section({
  id,
  title,
  description,
  actions,
  children,
  className,
}: SectionProps) {
  return (
    <section id={id} className={cn('scroll-mt-40', className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-section font-semibold text-ink">{title}</h2>
          {description ? (
            <p className="text-ui text-ink-muted">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
