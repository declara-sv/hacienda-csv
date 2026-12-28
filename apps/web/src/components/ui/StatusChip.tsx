import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react'
import { useI18n } from '#/i18n/I18nProvider'
import { Chip } from './Chip'
import type { ChipTone } from './Chip'
import type { MessageKey } from '#/i18n/messages'
import type { GenerationRunStatus } from '#/lib/api-types'
import type { LucideIcon } from 'lucide-react'

const config: Record<
  GenerationRunStatus,
  { label: MessageKey; tone: ChipTone; icon: LucideIcon; spin?: boolean }
> = {
  Pending: {
    label: 'statusPending',
    tone: 'neutral',
    icon: Clock,
  },
  Running: {
    label: 'statusRunning',
    tone: 'accent',
    icon: Loader2,
    spin: true,
  },
  Completed: {
    label: 'statusCompleted',
    tone: 'success',
    icon: CheckCircle2,
  },
  Failed: {
    label: 'statusFailed',
    tone: 'danger',
    icon: AlertCircle,
  },
}

export function StatusChip({ status }: { status: GenerationRunStatus }) {
  const { t } = useI18n()
  const { label, tone, icon, spin } = config[status]

  return (
    <Chip tone={tone} icon={icon} spin={spin}>
      {t(label)}
    </Chip>
  )
}
