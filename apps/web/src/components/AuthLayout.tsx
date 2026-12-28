import { FileDown, FileUp, Users } from 'lucide-react'
import { IconWell } from '#/components/ui/Icon'
import { useI18n } from '#/i18n/I18nProvider'
import type { CSSProperties, ReactNode } from 'react'

type AuthLayoutProps = {
  footer?: ReactNode
  children: ReactNode
}

/** Clerk's card carries the page title (an h1), so the layout adds none. */
export function AuthLayout({ footer, children }: AuthLayoutProps) {
  const { t } = useI18n()

  const points = [
    { icon: Users, text: t('authPanelPoint1') },
    { icon: FileUp, text: t('authPanelPoint2') },
    { icon: FileDown, text: t('authPanelPoint3') },
  ]

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-16">
      <aside className="rise hidden rounded-container bg-accent panel-pad text-accent-ink lg:sticky lg:top-24 lg:block">
        <p className="font-title text-display">{t('authPanelTitle')}</p>
        <p className="mt-4 max-w-[38ch] text-body leading-relaxed text-accent-ink/85">
          {t('authPanelBody')}
        </p>
        <ul className="mt-8 space-y-4">
          {points.map(({ icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-3 text-ui font-semibold"
            >
              <IconWell icon={icon} tone="inverse" size="sm" />
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <section
        className="rise w-full max-w-md"
        style={{ '--i': 1 } as CSSProperties}
      >
        {children}
        {footer ? (
          <p className="mt-8 text-ui text-ink-muted">{footer}</p>
        ) : null}
      </section>
    </div>
  )
}
