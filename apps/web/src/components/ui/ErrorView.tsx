import { Link, useRouter } from '@tanstack/react-router'
import { AlertTriangle, MapPinOff } from 'lucide-react'
import { useI18n } from '#/i18n/I18nProvider'
import { Button, buttonClasses } from './Button'
import { IconWell } from './Icon'
import { Panel } from './Surface'

export function ErrorView({ error }: { error: unknown }) {
  const { t } = useI18n()
  const router = useRouter()
  const detail = error instanceof Error ? error.message : null

  return (
    <Panel
      role="alert"
      elevated
      className="rise mx-auto flex max-w-lg flex-col items-start gap-4"
    >
      <IconWell icon={AlertTriangle} tone="danger" />
      <div className="space-y-1">
        <h1 className="text-section font-semibold text-ink">
          {t('errorTitle')}
        </h1>
        <p className="text-ui text-ink-muted">{t('errorBody')}</p>
        {detail ? (
          <p className="pt-2 font-mono text-meta text-ink-muted">{detail}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button onClick={() => router.invalidate()}>{t('errorRetry')}</Button>
        <Link to="/clients" className={buttonClasses('secondary')}>
          {t('errorHome')}
        </Link>
      </div>
    </Panel>
  )
}

export function NotFoundView() {
  const { t } = useI18n()

  return (
    <Panel
      elevated
      className="rise mx-auto flex max-w-lg flex-col items-start gap-4"
    >
      <IconWell icon={MapPinOff} />
      <div className="space-y-1">
        <h1 className="text-section font-semibold text-ink">
          {t('notFoundTitle')}
        </h1>
        <p className="text-ui text-ink-muted">{t('notFoundBody')}</p>
      </div>
      <Link to="/clients" className={buttonClasses('primary')}>
        {t('errorHome')}
      </Link>
    </Panel>
  )
}
