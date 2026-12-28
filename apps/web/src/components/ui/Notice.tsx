import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react'
import { useI18n } from '#/i18n/I18nProvider'
import { cn } from '#/lib/cn'
import { Icon } from './Icon'

type NoticeProps = {
  variant: 'error' | 'success' | 'warning'
  children: React.ReactNode
  onDismiss?: () => void
  className?: string
}

export function Notice({
  variant,
  children,
  onDismiss,
  className,
}: NoticeProps) {
  const { t } = useI18n()
  const isError = variant === 'error'
  const glyph = isError
    ? AlertCircle
    : variant === 'warning'
      ? AlertTriangle
      : CheckCircle2

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'rise flex items-start gap-3 rounded-control px-4 py-3 text-ui',
        isError
          ? 'bg-danger-soft text-danger'
          : variant === 'warning'
            ? 'bg-warning-soft text-warning'
            : 'bg-success-soft text-success',
        className,
      )}
    >
      <Icon as={glyph} className="mt-0.5" />
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('dismiss')}
          className="-mx-2 -my-1.5 shrink-0 inline-flex size-8 items-center justify-center rounded-control transition hover:bg-surface-raised/60"
        >
          <Icon as={X} />
        </button>
      ) : null}
    </div>
  )
}
