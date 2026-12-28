import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useI18n } from '#/i18n/I18nProvider'
import { cn } from '#/lib/cn'
import { Skeleton } from './Skeleton'
import { Icon } from './Icon'
import type { LinkProps } from '@tanstack/react-router'

export type Crumb = {
  label: string | null
  to?: LinkProps['to']
  params?: LinkProps['params']
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  const { t } = useI18n()

  return (
    <nav aria-label={t('breadcrumbLabel')} className="text-ui">
      <ol className="flex items-center gap-1.5">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li
              key={index}
              title={index === 1 ? (item.label ?? undefined) : undefined}
              // The client name (always second) is the only long crumb, so it
              // is the one that gives way. Hovering shows it in full.
              className={cn(
                'flex items-center gap-1.5',
                index === 1 ? 'min-w-0' : 'shrink-0',
              )}
            >
              {index > 0 ? (
                <Icon
                  as={ChevronRight}
                  kind="chip"
                  className="text-ink-muted"
                />
              ) : null}
              {item.label === null ? (
                <Skeleton className="h-4 w-24" />
              ) : last || !item.to ? (
                <span
                  className="truncate font-semibold text-ink"
                  aria-current={last ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  params={item.params}
                  className="truncate rounded-control text-ink-muted transition hover:text-accent"
                >
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
