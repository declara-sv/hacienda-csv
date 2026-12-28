import { IconWell } from './Icon'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  body?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="rise flex flex-col items-center gap-4 rounded-container border border-line px-6 py-10 text-center">
      <IconWell icon={icon} />
      <div className="space-y-1">
        <p className="text-body font-semibold text-ink">{title}</p>
        {body ? (
          <p className="max-w-[48ch] text-ui text-ink-muted">{body}</p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  )
}
