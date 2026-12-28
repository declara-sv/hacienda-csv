import { Show, UserButton, useAuth } from '@clerk/tanstack-react-start'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useI18n } from '#/i18n/I18nProvider'
import { meApi } from '#/lib/api-client'
import { buttonClasses } from './ui/Button'

const navLink =
  'inline-flex h-9 items-center rounded-full px-3 text-ui font-semibold text-ink transition duration-200 hover:bg-accent-soft sm:px-4'

const meQueryKey = ['me'] as const

function AccountName() {
  const { isSignedIn } = useAuth()
  const { data } = useQuery({
    queryKey: meQueryKey,
    queryFn: meApi.get,
    enabled: isSignedIn === true,
    staleTime: 5 * 60 * 1000,
  })

  // Without a name claim the account is named after the email; the avatar
  // menu already shows that, so the header stays quiet.
  if (!data || data.account.name === data.user.email) return null

  return (
    <span
      className="hidden max-w-[20ch] truncate text-ui text-ink-muted md:block"
      title={data.account.name}
    >
      {data.account.name}
    </span>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-sticky border-b border-line bg-surface-raised">
        <div className="page-gutter mx-auto flex h-header max-w-6xl items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-control"
            aria-label={t('appName')}
          >
            <span
              className="inline-flex size-8 items-center justify-center rounded-control bg-accent font-title text-section font-semibold text-accent-ink"
              aria-hidden
            >
              A
            </span>
            <span
              className="font-title text-brand font-semibold text-ink"
              aria-hidden
            >
              Anexos<span className="text-accent">Fácil</span>
            </span>
          </Link>

          <nav
            aria-label="Principal"
            className="flex items-center gap-1 sm:gap-2"
          >
            <Show when="signed-in">
              <Link
                to="/clients"
                className={navLink}
                activeProps={{
                  className: `${navLink} bg-ink text-surface hover:bg-ink`,
                }}
              >
                {t('menuClients')}
              </Link>
              <AccountName />
              <span className="inline-flex size-9 items-center justify-center">
                <UserButton />
              </span>
            </Show>
            <Show when="signed-out">
              <Link to="/login" className={navLink}>
                {t('menuLogin')}
              </Link>
              <Link
                to="/signup"
                className={buttonClasses('primary', 'sm', 'h-9 rounded-full')}
              >
                {t('menuRegister')}
              </Link>
            </Show>
          </nav>
        </div>
      </header>

      <main className="page-gutter mx-auto w-full max-w-6xl flex-1 py-8 md:py-10">
        {children}
      </main>
    </div>
  )
}
