import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileSearch,
  Pencil,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DocumentEditDialog } from './DocumentEditDialog'
import { Button } from '#/components/ui/Button'
import { Chip } from '#/components/ui/Chip'
import { EmptyState } from '#/components/ui/EmptyState'
import { Checkbox, Field, Select } from '#/components/ui/Field'
import { Icon } from '#/components/ui/Icon'
import { Notice } from '#/components/ui/Notice'
import { RowListSkeleton } from '#/components/ui/Skeleton'
import { MetricTile } from '#/components/ui/Surface'
import { useI18n } from '#/i18n/I18nProvider'
import { ApiError, documentsApi } from '#/lib/api-client'
import { cn } from '#/lib/cn'
import {
  documentReference,
  dteTypeLabel,
  filterDocuments,
  summarizeDocuments,
} from '#/lib/dte'
import { formatCents, formatIsoDate, formatMoney, toCents } from '#/lib/format'
import { rentaLabel, rentaOptionLabel, useRentaCatalog } from '#/lib/renta'
import type { ClientRentaDefaults } from './DocumentEditDialog'
import type { ChipTone } from '#/components/ui/Chip'
import type { AnexoFilter, StatusFilter } from '#/lib/dte'
import type { MessageKey } from '#/i18n/messages'
import type {
  DocumentBulkUpdate,
  DocumentDto,
  DocumentPatch,
  DocumentStatus,
  RentaCatalogEntry,
} from '#/lib/api-types'
import type { LucideIcon } from 'lucide-react'

export const documentsQueryKey = (clientId: string, periodId: string) =>
  ['documents', clientId, periodId] as const

type PeriodReviewProps = {
  clientId: string
  periodId: string
  documents: DocumentDto[]
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  clientDefaults?: ClientRentaDefaults | null
  /** Locks edits, e.g. while a generation request is in flight. */
  disabled?: boolean
  /** Bump to show only documents with errors (the generate bar's shortcut). */
  showErrorsSignal?: number
}

const messageOf = (error: unknown, fallback: string) =>
  error instanceof ApiError ? error.message : fallback

const statusConfig: Record<
  DocumentStatus,
  { label: MessageKey; tone: ChipTone; icon: LucideIcon }
> = {
  Error: {
    label: 'reviewStatusError',
    tone: 'danger',
    icon: AlertCircle,
  },
  Warning: {
    label: 'reviewStatusWarning',
    tone: 'warning',
    icon: AlertTriangle,
  },
  Ok: {
    label: 'reviewStatusOk',
    tone: 'success',
    icon: CheckCircle2,
  },
}

// Bulk selects: keep the current value, fall back to the client, or set a code.
const KEEP = '__keep'
const CLIENT = '__client'

const editTriggerId = (documentId: string) => `edit-document-${documentId}`

export function PeriodReview({
  clientId,
  periodId,
  documents,
  isLoading = false,
  error,
  onRetry,
  clientDefaults = null,
  disabled = false,
  showErrorsSignal = 0,
}: PeriodReviewProps) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const catalogQuery = useRentaCatalog()
  const catalog = catalogQuery.data
  const queryKey = documentsQueryKey(clientId, periodId)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [anexoFilter, setAnexoFilter] = useState<AnexoFilter>('all')
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [bulkOperacion, setBulkOperacion] = useState(KEEP)
  const [bulkIngreso, setBulkIngreso] = useState(KEEP)
  const [mutationError, setMutationError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (showErrorsSignal === 0) return
    setStatusFilter('Error')
    setAnexoFilter('all')
  }, [showErrorsSignal])

  const summary = useMemo(() => summarizeDocuments(documents), [documents])
  const visible = useMemo(
    () => filterDocuments(documents, statusFilter, anexoFilter),
    [documents, statusFilter, anexoFilter],
  )

  // Drop selections of documents that disappeared (deleted or re-read files).
  useEffect(() => {
    setSelected((current) => {
      const ids = new Set(documents.map((document) => document.id))
      const next = new Set([...current].filter((id) => ids.has(id)))
      return next.size === current.size ? current : next
    })
  }, [documents])

  const invalidate = () => queryClient.invalidateQueries({ queryKey })

  const updateMutation = useMutation({
    mutationKey: queryKey,
    mutationFn: ({ id, patch }: { id: string; patch: DocumentPatch }) =>
      documentsApi.update(clientId, periodId, id, patch),
    onMutate: () => {
      setMutationError(null)
      setSuccess(null)
    },
    onSuccess: (updated) => {
      if (updated) {
        queryClient.setQueryData<DocumentDto[]>(queryKey, (current) =>
          current?.map((item) => (item.id === updated.id ? updated : item)),
        )
      }
    },
    // Issues depend on the whole period (duplicates), so always re-read.
    onSettled: () => invalidate(),
  })

  const bulkMutation = useMutation({
    mutationKey: queryKey,
    mutationFn: (update: DocumentBulkUpdate) =>
      documentsApi.bulkUpdate(clientId, periodId, update),
    onMutate: () => {
      setMutationError(null)
      setSuccess(null)
    },
    onSuccess: (_data, update) => {
      setSuccess(
        update.documentIds.length === 1
          ? t('bulkAppliedOne')
          : t('bulkApplied', { count: update.documentIds.length }),
      )
      setSelected(new Set())
      setBulkOperacion(KEEP)
      setBulkIngreso(KEEP)
    },
    onError: (err) => setMutationError(messageOf(err, t('bulkError'))),
    onSettled: () => invalidate(),
  })

  const busy = disabled || bulkMutation.isPending
  const editing = documents.find((document) => document.id === editingId)

  const toggleIncluded = (document: DocumentDto) =>
    updateMutation.mutate(
      { id: document.id, patch: { excluded: !document.excluded } },
      {
        onError: (err) => setMutationError(messageOf(err, t('editSaveError'))),
      },
    )

  const visibleIds = visible.map((document) => document.id)
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selected.has(id))
  const someVisibleSelected = visibleIds.some((id) => selected.has(id))
  const selectAllRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (selectAllRef.current)
      selectAllRef.current.indeterminate =
        someVisibleSelected && !allVisibleSelected
  }, [someVisibleSelected, allVisibleSelected])

  const toggleAllVisible = () =>
    setSelected((current) => {
      const next = new Set(current)
      if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id))
      else visibleIds.forEach((id) => next.add(id))
      return next
    })

  const toggleOne = (id: string) =>
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const bulkValue = (value: string) =>
    value === KEEP ? undefined : value === CLIENT ? null : value

  const applyBulkCodes = () => {
    const update: DocumentBulkUpdate = { documentIds: [...selected] }
    const operacion = bulkValue(bulkOperacion)
    const ingreso = bulkValue(bulkIngreso)
    if (operacion !== undefined) update.tipoOperacionRenta = operacion
    if (ingreso !== undefined) update.tipoIngresoRenta = ingreso
    bulkMutation.mutate(update)
  }

  if (isLoading && documents.length === 0) {
    return (
      <div role="status">
        <span className="sr-only">{t('reviewLoading')}</span>
        <RowListSkeleton />
      </div>
    )
  }

  return (
    // isolate: the bulk bar must stay below the page's sticky generate bar.
    <div className="isolate flex flex-col gap-4">
      {error ? (
        <div className="space-y-2">
          <Notice variant="error">{error}</Notice>
          {onRetry ? (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {t('errorRetry')}
            </Button>
          ) : null}
        </div>
      ) : null}

      {!error && documents.length === 0 ? (
        <EmptyState
          icon={FileSearch}
          title={t('reviewEmpty')}
          body={t('reviewEmptyBody')}
        />
      ) : null}

      {documents.length > 0 ? (
        <>
          <dl
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
            aria-label={t('reviewSummaryLabel')}
          >
            <SummaryTile
              label={t('anexo1Title')}
              value={formatCents(summary.anexo1.totalCents)}
              detail={t('reviewDocumentsCount', {
                count: summary.anexo1.count,
              })}
            />
            <SummaryTile
              label={t('anexo2Title')}
              value={formatCents(summary.anexo2.totalCents)}
              detail={t('reviewDocumentsCount', {
                count: summary.anexo2.count,
              })}
            />
            <SummaryTile
              label={t('reviewSummaryOther')}
              value={String(summary.excluded + summary.withoutAnexo)}
              detail={t('reviewSummaryOtherDetail', {
                excluded: summary.excluded,
                none: summary.withoutAnexo,
              })}
            />
            <SummaryTile
              label={t('reviewSummaryErrors')}
              value={String(summary.blockingErrors)}
              detail={t('reviewSummaryWarnings', { count: summary.warnings })}
              tone={summary.blockingErrors > 0 ? 'danger' : 'default'}
            />
          </dl>

          {mutationError ? (
            <Notice variant="error" onDismiss={() => setMutationError(null)}>
              {mutationError}
            </Notice>
          ) : null}
          {success ? (
            <Notice variant="success" onDismiss={() => setSuccess(null)}>
              {success}
            </Notice>
          ) : null}

          <div className="flex flex-wrap items-end gap-3">
            <Field id="review-filter-status" label={t('reviewFilterStatus')}>
              <Select
                id="review-filter-status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
              >
                <option value="all">{t('reviewFilterAll')}</option>
                <option value="Error">{t('reviewStatusError')}</option>
                <option value="Warning">{t('reviewStatusWarning')}</option>
                <option value="Ok">{t('reviewStatusOk')}</option>
              </Select>
            </Field>
            <Field id="review-filter-anexo" label={t('reviewFilterAnexo')}>
              <Select
                id="review-filter-anexo"
                value={anexoFilter}
                onChange={(event) =>
                  setAnexoFilter(event.target.value as AnexoFilter)
                }
              >
                <option value="all">{t('reviewFilterAll')}</option>
                <option value="1">{t('anexoLabel', { anexo: 1 })}</option>
                <option value="2">{t('anexoLabel', { anexo: 2 })}</option>
                <option value="none">{t('anexoNone')}</option>
              </Select>
            </Field>
            <p className="pb-2 text-ui text-ink-muted" aria-live="polite">
              {t('reviewShowing', {
                shown: visible.length,
                total: documents.length,
              })}
            </p>
          </div>

          {selected.size > 0 ? (
            <section
              aria-label={t('bulkLabel')}
              className="z-sticky flex flex-wrap items-center gap-2 rounded-container border border-accent bg-accent-soft px-4 py-3 shadow-raised sm:sticky sm:top-36"
            >
              <p className="mr-1 text-ui font-semibold text-ink">
                {t('bulkSelected', { count: selected.size })}
              </p>
              <BulkRentaSelect
                id="bulk-tipo-operacion"
                label={t('fieldTipoOperacion')}
                entries={catalog?.tipoOperacion}
                value={bulkOperacion}
                onChange={setBulkOperacion}
                disabled={busy}
              />
              <BulkRentaSelect
                id="bulk-tipo-ingreso"
                label={t('fieldTipoIngreso')}
                entries={catalog?.tipoIngreso}
                value={bulkIngreso}
                onChange={setBulkIngreso}
                disabled={busy}
              />
              <Button
                size="sm"
                onClick={applyBulkCodes}
                disabled={
                  busy || (bulkOperacion === KEEP && bulkIngreso === KEEP)
                }
                loading={bulkMutation.isPending}
                loadingLabel={t('saving')}
              >
                {t('bulkApplyCodes')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() =>
                  bulkMutation.mutate({
                    documentIds: [...selected],
                    excluded: true,
                  })
                }
              >
                {t('bulkExclude')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() =>
                  bulkMutation.mutate({
                    documentIds: [...selected],
                    excluded: false,
                  })
                }
              >
                {t('bulkInclude')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="sm:ml-auto"
                disabled={bulkMutation.isPending}
                onClick={() => setSelected(new Set())}
              >
                {t('bulkClear')}
              </Button>
            </section>
          ) : null}

          {/* relative: the sr-only labels inside must not escape the scroll box
              and widen the whole page. */}
          <div className="relative overflow-x-auto rounded-container border border-line bg-surface-raised">
            <table className="w-full min-w-[60rem] border-collapse text-left text-ui">
              <caption className="sr-only">{t('reviewTableCaption')}</caption>
              <thead className="border-b border-line bg-surface-sunken/60 text-meta font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="w-10 px-3 py-3">
                    <Checkbox
                      ref={selectAllRef}
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                      disabled={visibleIds.length === 0}
                      aria-label={t('reviewSelectAll')}
                    />
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colFecha')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colTipo')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colCodigoGeneracion')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colReceptor')}
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    {t('colMontos')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colRenta')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colEstado')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    {t('colIncluido')}
                  </th>
                  <th scope="col" className="px-3 py-3">
                    <span className="sr-only">{t('colAcciones')}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((document) => (
                  <DocumentRow
                    key={document.id}
                    document={document}
                    operacionEntries={catalog?.tipoOperacion}
                    ingresoEntries={catalog?.tipoIngreso}
                    selected={selected.has(document.id)}
                    onToggleSelected={() => toggleOne(document.id)}
                    onToggleIncluded={() => toggleIncluded(document)}
                    togglingIncluded={
                      updateMutation.isPending &&
                      updateMutation.variables.id === document.id
                    }
                    onEdit={() => setEditingId(document.id)}
                    disabled={busy}
                  />
                ))}
              </tbody>
            </table>
            {visible.length === 0 ? (
              <p className="px-4 py-6 text-center text-ui text-ink-muted">
                {t('reviewNoMatches')}
              </p>
            ) : null}
          </div>
        </>
      ) : null}

      {editing ? (
        <DocumentEditDialog
          key={editing.id}
          document={editing}
          catalog={catalog}
          clientDefaults={clientDefaults}
          onClose={() => setEditingId(null)}
          onSave={(patch) =>
            updateMutation.mutateAsync({ id: editing.id, patch })
          }
        />
      ) : null}
    </div>
  )
}

function SummaryTile({
  label,
  value,
  detail,
  tone = 'default',
}: {
  label: string
  value: string
  detail: string
  tone?: 'default' | 'danger'
}) {
  return (
    <MetricTile
      label={label}
      value={value}
      detail={detail}
      tone={tone}
      emphasis="value"
    />
  )
}

function BulkRentaSelect({
  id,
  label,
  entries,
  value,
  onChange,
  disabled,
}: {
  id: string
  label: string
  entries: readonly RentaCatalogEntry[] | undefined
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="shrink-0 text-ui text-ink">
        {label}
      </label>
      <Select
        id={id}
        controlSize="sm"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value={KEEP}>{t('bulkKeep')}</option>
        <option value={CLIENT}>{t('bulkUseClient')}</option>
        {entries?.map((entry) => (
          <option key={entry.code} value={entry.code}>
            {rentaOptionLabel(entry)}
          </option>
        ))}
      </Select>
    </div>
  )
}

type DocumentRowProps = {
  document: DocumentDto
  operacionEntries: readonly RentaCatalogEntry[] | undefined
  ingresoEntries: readonly RentaCatalogEntry[] | undefined
  selected: boolean
  onToggleSelected: () => void
  onToggleIncluded: () => void
  togglingIncluded: boolean
  onEdit: () => void
  disabled: boolean
}

function DocumentRow({
  document,
  operacionEntries,
  ingresoEntries,
  selected,
  onToggleSelected,
  onToggleIncluded,
  togglingIncluded,
  onEdit,
  disabled,
}: DocumentRowProps) {
  const { t } = useI18n()
  const reference = documentReference(document)
  // Total first; the parts only when they carry a value.
  const parts = [
    { key: 'grav', label: t('fieldGravadas'), value: document.totalGravadas },
    { key: 'ex', label: t('fieldExentas'), value: document.totalExentas },
    { key: 'ns', label: t('fieldNoSujetas'), value: document.totalNoSujetas },
    { key: 'iva', label: t('fieldIva'), value: document.iva },
  ].filter((part) => toCents(part.value) !== 0)

  return (
    <tr
      className={cn(
        'align-top',
        selected && 'bg-accent-soft/40',
        document.excluded && 'text-ink-muted',
      )}
    >
      <td className="px-3 py-3">
        <Checkbox
          checked={selected}
          onChange={onToggleSelected}
          aria-label={t('reviewSelectDocument', { reference })}
        />
      </td>
      <td className="whitespace-nowrap px-3 py-3 tabular-nums">
        {formatIsoDate(document.fechaEmision) || '—'}
        {document.horaEmision ? (
          <span className="block text-meta text-ink-muted">
            {document.horaEmision}
          </span>
        ) : null}
      </td>
      <td className="px-3 py-3">
        <span className="whitespace-nowrap font-semibold">
          {dteTypeLabel(document.tipoDte)}
        </span>
        <span className="block whitespace-nowrap text-meta text-ink-muted">
          {document.anexo ? (
            t('anexoLabel', { anexo: document.anexo })
          ) : (
            <span title={t('anexoNoneHint')}>{t('anexoNone')}</span>
          )}
        </span>
        <span
          className="block max-w-36 truncate text-meta text-ink-muted"
          title={document.originalFileName}
        >
          {document.originalFileName}
        </span>
      </td>
      <td className="px-3 py-3">
        {document.codigoGeneracion ? (
          <CopyableCode value={document.codigoGeneracion} />
        ) : (
          <span className="text-ink-muted">—</span>
        )}
      </td>
      <td className="px-3 py-3">
        <span className="block max-w-44 break-words">
          {document.receptorNombre ?? '—'}
        </span>
        <ReceptorIds document={document} />
      </td>
      <td className="px-3 py-3 text-right">
        <span className="block whitespace-nowrap font-semibold tabular-nums">
          {formatMoney(document.total)}
        </span>
        {parts.map((part) => (
          <span
            key={part.key}
            className="block whitespace-nowrap text-meta text-ink-muted tabular-nums"
          >
            {part.label} {formatMoney(part.value)}
          </span>
        ))}
      </td>
      <td className="px-3 py-3">
        <span className="flex flex-col gap-1">
          <RentaCell
            prefix={t('rentaOperacionShort')}
            code={document.effectiveTipoOperacion}
            overridden={document.tipoOperacionRenta !== null}
            entries={operacionEntries}
          />
          <RentaCell
            prefix={t('rentaIngresoShort')}
            code={document.effectiveTipoIngreso}
            overridden={document.tipoIngresoRenta !== null}
            entries={ingresoEntries}
          />
        </span>
      </td>
      <td className="px-3 py-3">
        <IssuesCell document={document} />
      </td>
      <td className="px-3 py-3">
        <label className="inline-flex items-center gap-2">
          <Checkbox
            role="switch"
            checked={!document.excluded}
            disabled={disabled || togglingIncluded}
            onChange={onToggleIncluded}
            aria-label={t('reviewIncludeDocument', { reference })}
          />
          <span className="text-meta" aria-hidden>
            {document.excluded ? t('reviewExcluded') : t('reviewIncluded')}
          </span>
        </label>
      </td>
      <td className="px-3 py-3">
        <Button
          id={editTriggerId(document.id)}
          variant="ghost"
          size="sm"
          icon={<Icon as={Pencil} />}
          disabled={disabled}
          aria-label={t('reviewEditDocument', { reference })}
          title={t('edit')}
          onClick={onEdit}
        />
      </td>
    </tr>
  )
}

function ReceptorIds({ document }: { document: DocumentDto }) {
  const { t } = useI18n()
  const ids = [
    document.receptorNit ? `${t('fieldNit')} ${document.receptorNit}` : null,
    document.receptorDui ? `${t('fieldDui')} ${document.receptorDui}` : null,
    document.receptorNrc ? `${t('fieldNrc')} ${document.receptorNrc}` : null,
  ].filter(Boolean)
  if (ids.length === 0) return null
  return (
    <span className="block text-meta tabular-nums text-ink-muted">
      {ids.map((id) => (
        <span key={id} className="block whitespace-nowrap">
          {id}
        </span>
      ))}
    </span>
  )
}

function CopyableCode({ value }: { value: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <span className="flex items-start gap-1">
      <code className="block w-[19ch] select-all break-all font-mono text-meta leading-5 text-ink">
        {value}
      </code>
      <button
        type="button"
        className="-my-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-control text-ink-muted transition hover:bg-accent-soft hover:text-accent"
        aria-label={copied ? t('copied') : t('copyCode', { code: value })}
        title={copied ? t('copied') : t('copy')}
        onClick={() => {
          // Clipboard is missing on insecure origins; the code stays selectable.
          try {
            void navigator.clipboard
              .writeText(value)
              .then(() => setCopied(true))
              .catch(() => setCopied(false))
          } catch {
            setCopied(false)
          }
        }}
      >
        {copied ? (
          <Icon as={Check} kind="chip" />
        ) : (
          <Icon as={Copy} kind="chip" />
        )}
      </button>
    </span>
  )
}

function RentaCell({
  prefix,
  code,
  overridden,
  entries,
}: {
  prefix: string
  code: string | null
  overridden: boolean
  entries: readonly RentaCatalogEntry[] | undefined
}) {
  const { t } = useI18n()
  if (!code) {
    return (
      <span className="whitespace-nowrap text-meta">
        <span className="text-ink-muted">{prefix} </span>
        <span className="font-semibold text-danger">{t('rentaMissing')}</span>
      </span>
    )
  }
  const label = rentaLabel(entries, code)
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap text-meta"
      title={label}
    >
      <span className="text-ink-muted">{prefix}</span>
      <span className="font-semibold tabular-nums text-ink">{code}</span>
      <Chip size="sm" tone={overridden ? 'accent' : 'neutral'}>
        {overridden ? t('rentaOverride') : t('rentaFromClient')}
      </Chip>
      <span className="sr-only">{label}</span>
    </span>
  )
}

function IssuesCell({ document }: { document: DocumentDto }) {
  const { t } = useI18n()
  const { label, tone, icon } = statusConfig[document.status]
  const chip = (
    <Chip tone={tone} icon={icon}>
      {t(label)}
      {document.issues.length > 0 ? ` (${document.issues.length})` : null}
    </Chip>
  )
  const badges = (
    <span className="mt-1 flex flex-wrap gap-1">
      {document.edited ? (
        <span className="text-meta text-ink-muted">{t('reviewEdited')}</span>
      ) : null}
      {document.extractionMethod === 'Ai' ? (
        <span className="text-meta text-ink-muted">{t('reviewReadByAi')}</span>
      ) : null}
    </span>
  )
  if (document.issues.length === 0) {
    return (
      <>
        {chip}
        {badges}
      </>
    )
  }
  return (
    <details className="group max-w-56">
      <summary
        className="cursor-pointer list-none"
        title={document.issues.map((issue) => issue.message).join('\n')}
      >
        {chip}
        <span className="sr-only">{t('reviewShowIssues')}</span>
        <span
          className={cn(
            'mt-1 line-clamp-2 text-meta group-open:hidden',
            document.status === 'Error' ? 'text-danger' : 'text-warning',
          )}
          aria-hidden
        >
          {document.issues[0]?.message}
        </span>
      </summary>
      <ul className="mt-2 space-y-1">
        {document.issues.map((issue, index) => (
          <li
            key={`${issue.code}-${index}`}
            className={cn(
              'text-meta',
              issue.severity === 'Error' ? 'text-danger' : 'text-warning',
            )}
          >
            <span className="font-semibold">
              {issue.severity === 'Error' ? t('issueError') : t('issueWarning')}
              :
            </span>{' '}
            {issue.message}
          </li>
        ))}
      </ul>
      {badges}
    </details>
  )
}
