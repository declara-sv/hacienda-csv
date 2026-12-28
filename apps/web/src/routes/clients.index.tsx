import { Link, createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  CalendarDays,
  Plus,
  Search,
  SearchX,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Icon } from '#/components/ui/Icon'
import { Button } from '#/components/ui/Button'
import { EmptyState } from '#/components/ui/EmptyState'
import { ClientForm } from '#/components/clients/ClientForm'
import { Input } from '#/components/ui/Field'
import { Notice } from '#/components/ui/Notice'
import { PageHeader } from '#/components/ui/PageHeader'
import { TileGridSkeleton } from '#/components/ui/Skeleton'
import { PageStack, Panel } from '#/components/ui/Surface'
import { useI18n } from '#/i18n/I18nProvider'
import { cn } from '#/lib/cn'
import { ApiError, clientsApi } from '#/lib/api-client'
import type { ClientSummary } from '#/lib/api-types'
import type { CSSProperties } from 'react'

export const Route = createFileRoute('/clients/')({
  head: () => ({ meta: [{ title: 'Clientes | AnexosFácil' }] }),
  component: ClientsHomePage,
})

function ClientsHomePage() {
  const { t } = useI18n()

  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  const clientsQuery = useQuery({
    queryKey: ['clients'],
    queryFn: clientsApi.list,
  })

  const clients = clientsQuery.data ?? []
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return clients
    return clients.filter(
      (client) =>
        client.name.toLowerCase().includes(needle) ||
        client.taxId.toLowerCase().includes(needle),
    )
  }, [clients, query])

  const noClients = clientsQuery.isSuccess && clients.length === 0

  const openCreate = () => {
    setSuccess(null)
    setCreating(true)
  }

  return (
    <PageStack>
      <PageHeader
        title={t('clientsTitle')}
        description={t('clientsIntro')}
        actions={
          // The form has its own Cancel; the empty state has its own button.
          !creating && !noClients ? (
            <Button icon={<Icon as={Plus} />} onClick={openCreate}>
              {t('createClient')}
            </Button>
          ) : null
        }
      />

      {creating ? (
        <NewClientForm
          onCancel={() => setCreating(false)}
          onCreated={() => {
            setCreating(false)
            setSuccess(t('clientCreated'))
          }}
        />
      ) : null}

      {success ? (
        <Notice variant="success" onDismiss={() => setSuccess(null)}>
          {success}
        </Notice>
      ) : null}

      <section
        aria-labelledby="clients-list-heading"
        className="flex flex-col gap-4"
      >
        <div
          className={cn(
            'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
            noClients && 'sr-only',
          )}
        >
          <h2
            id="clients-list-heading"
            className="text-section font-semibold text-ink"
          >
            {clientsQuery.isSuccess
              ? clients.length === 1
                ? t('clientsCountOne')
                : t('clientsCount', { count: clients.length })
              : t('clientsListLabel')}
          </h2>
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="clients-search" className="sr-only">
              {t('clientsSearch')}
            </label>
            <Icon
              as={Search}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <Input
              id="clients-search"
              type="search"
              className="pl-9"
              placeholder={t('clientsSearch')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              disabled={clientsQuery.isLoading || clients.length === 0}
            />
          </div>
        </div>

        {clientsQuery.isLoading ? <TileGridSkeleton /> : null}

        {clientsQuery.isError ? (
          <Notice variant="error">
            {clientsQuery.error instanceof ApiError
              ? clientsQuery.error.message
              : t('clientLoadingError')}
          </Notice>
        ) : null}

        {clientsQuery.isSuccess && clients.length === 0 ? (
          <EmptyState
            icon={Users}
            title={t('clientsEmpty')}
            body={t('clientsEmptyBody')}
            action={
              !creating ? (
                <Button icon={<Icon as={Plus} />} onClick={openCreate}>
                  {t('createClient')}
                </Button>
              ) : undefined
            }
          />
        ) : null}

        {clientsQuery.isSuccess &&
        clients.length > 0 &&
        filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={t('clientsNoResults', { query: query.trim() })}
            body={t('clientsNoResultsBody')}
          />
        ) : null}

        {filtered.length > 0 ? (
          <ul
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
            aria-label={t('clientsListLabel')}
          >
            {filtered.map((client, index) => (
              <li
                key={client.id}
                className="rise"
                style={{ '--i': index } as CSSProperties}
              >
                <ClientTile client={client} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </PageStack>
  )
}

function ClientTile({ client }: { client: ClientSummary }) {
  const { t } = useI18n()
  const periods =
    client.filingPeriodsCount === 1
      ? t('clientPeriodsOne')
      : t('clientPeriodsMany', { count: client.filingPeriodsCount })

  return (
    <Link
      to="/clients/$clientId"
      params={{ clientId: client.id }}
      className="group flex h-full flex-col justify-between gap-6 rounded-container border border-line bg-surface-raised p-4 shadow-raised transition duration-200 ease-out-expo hover:-translate-y-0.5 hover:border-accent"
    >
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink transition group-hover:text-accent">
          {client.name}
        </p>
        <p className="mt-0.5 text-ui tabular-nums text-ink-muted">
          {client.taxId}
        </p>
      </div>
      <div className="flex items-center justify-between text-ui text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Icon as={CalendarDays} kind="decorative" />
          {periods}
        </span>
        <Icon
          as={ArrowRight}
          className="text-accent transition duration-200 group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  )
}

function NewClientForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void
  onCreated: () => void
}) {
  const { t } = useI18n()

  return (
    <Panel
      as="section"
      id="new-client"
      aria-labelledby="new-client-heading"
      className="rise"
    >
      <h2
        id="new-client-heading"
        className="text-section font-semibold text-ink"
      >
        {t('newClientTitle')}
      </h2>
      <div className="mt-4">
        <ClientForm
          idPrefix="new-client"
          onCancel={onCancel}
          onSaved={onCreated}
        />
      </div>
    </Panel>
  )
}
