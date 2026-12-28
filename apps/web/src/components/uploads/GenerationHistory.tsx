import { ChevronRight, Download, FileSpreadsheet } from 'lucide-react'
import type {
  Artifact,
  GenerationRun,
  GenerationRunFileStatus,
} from '#/lib/api-types'
import type { MessageKey } from '#/i18n/messages'
import { Button } from '#/components/ui/Button'
import { Chip } from '#/components/ui/Chip'
import { EmptyState } from '#/components/ui/EmptyState'
import { Icon } from '#/components/ui/Icon'
import { Notice } from '#/components/ui/Notice'
import { RowListSkeleton } from '#/components/ui/Skeleton'
import { StatusChip } from '#/components/ui/StatusChip'
import { Panel } from '#/components/ui/Surface'
import { useI18n } from '#/i18n/I18nProvider'
import { formatDateTime } from '#/lib/format'
import { cn } from '#/lib/cn'

export type GenerationHistoryProps = {
  runs: GenerationRun[]
  isLoading?: boolean
  error?: string | null
  downloadingArtifactIds?: ReadonlySet<string>
  onDownload: (artifact: Artifact) => void
  onRetry?: () => void
}

const fileStatusLabels: Record<GenerationRunFileStatus, MessageKey> = {
  Pending: 'statusPending',
  Included: 'generationFileIncluded',
  Failed: 'statusFailed',
}

export function GenerationHistory({
  runs,
  isLoading = false,
  error,
  downloadingArtifactIds,
  onDownload,
  onRetry,
}: GenerationHistoryProps) {
  const { t } = useI18n()
  const sortedRuns = [...runs].sort((a, b) => b.version - a.version)
  const latestCompletedId = sortedRuns.find(
    (run) => run.status === 'Completed',
  )?.id

  return (
    <div className="space-y-4">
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
      {isLoading && runs.length === 0 ? (
        <div role="status">
          <span className="sr-only">{t('loading')}</span>
          <RowListSkeleton />
        </div>
      ) : null}
      {!isLoading && !error && runs.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title={t('generationsEmpty')}
          body={t('generationsEmptyBody')}
        />
      ) : null}
      {sortedRuns.map((run) => {
        const latestCompleted = run.id === latestCompletedId
        const failedFiles = run.files.filter(
          (file) => file.status === 'Failed',
        ).length
        return (
          <Panel
            as="article"
            key={run.id}
            border={latestCompleted ? 'accent' : 'line'}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-body font-semibold text-ink">
                  {t('generationVersion', { version: run.version })}
                </h3>
                {latestCompleted ? (
                  <Chip tone="accent">{t('generationLatestCompleted')}</Chip>
                ) : null}
              </div>
              <StatusChip status={run.status} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-meta text-ink-muted">
              <p>
                {t('generationCreated', {
                  date: formatDateTime(run.createdAtUtc),
                })}
              </p>
              {run.startedAtUtc ? (
                <p>
                  {t('generationStarted', {
                    date: formatDateTime(run.startedAtUtc),
                  })}
                </p>
              ) : null}
              {run.completedAtUtc ? (
                <p>
                  {t('generationCompleted', {
                    date: formatDateTime(run.completedAtUtc),
                  })}
                </p>
              ) : null}
            </div>
            {run.errorMessage ? (
              <Notice variant="error">{run.errorMessage}</Notice>
            ) : null}
            {run.issues.length > 0 ? (
              <Notice variant="warning">
                <p className="font-semibold">
                  {t('generationIssues', { count: run.issues.length })}
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {run.issues.map((issue, index) => (
                    <li key={`${issue.code}-${index}`}>{issue.message}</li>
                  ))}
                </ul>
              </Notice>
            ) : null}
            {run.status === 'Completed' && failedFiles > 0 ? (
              <Notice variant="error">
                {t('generationPartialFailure', { count: failedFiles })}
              </Notice>
            ) : null}
            {run.artifacts.length > 0 ? (
              <ul className="flex flex-col gap-2 border-t border-line pt-4">
                {run.artifacts.map((artifact) => (
                  <li
                    key={artifact.id}
                    className="flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className="min-w-0 text-ui">
                      <span className="break-all font-semibold text-ink">
                        {artifact.fileName}
                      </span>
                      {typeof artifact.rowCount === 'number' ? (
                        <span className="text-ink-muted">
                          {' · '}
                          {artifact.rowCount === 1
                            ? t('artifactRowsOne')
                            : t('artifactRows', { count: artifact.rowCount })}
                        </span>
                      ) : null}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Icon as={Download} />}
                      loading={downloadingArtifactIds?.has(artifact.id)}
                      loadingLabel={t('downloading')}
                      aria-label={t('downloadArtifact', {
                        name: artifact.fileName,
                      })}
                      onClick={() => onDownload(artifact)}
                    >
                      {t('downloadCsv')}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}
            {run.files.length > 0 ? (
              <details className="group border-t border-line pt-4">
                <summary className="inline-flex cursor-pointer items-center gap-1.5 rounded-control text-ui font-semibold text-ink">
                  <Icon
                    as={ChevronRight}
                    className="text-ink-muted transition group-open:rotate-90"
                  />
                  {t('generationFiles', { count: run.files.length })}
                </summary>
                <ul className="mt-3 divide-y divide-line">
                  {run.files.map((file, index) => (
                    <li key={`${run.id}-${index}`} className="py-3 text-ui">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 break-all text-ink">
                          {file.originalFileName}
                        </span>
                        <span
                          className={cn(
                            'text-meta font-semibold',
                            file.status === 'Failed'
                              ? 'text-danger'
                              : 'text-ink-muted',
                          )}
                        >
                          {t(fileStatusLabels[file.status])}
                        </span>
                      </div>
                      {file.errorMessage ? (
                        <p className="mt-1 break-words text-danger">
                          {file.errorMessage}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </Panel>
        )
      })}
    </div>
  )
}
