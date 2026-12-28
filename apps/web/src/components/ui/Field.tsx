import { ChevronDown } from 'lucide-react'
import { cn } from '#/lib/cn'
import { Icon } from './Icon'
import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

/*
  Form pattern: label above, control, hint or error below, gap-2.
  Placeholders are never used as labels.
*/

type FieldProps = {
  id: string
  label: string
  hint?: string
  error?: string | null
  className?: string
  children: ReactNode
}

export function fieldDescribedBy(
  id: string,
  hint?: string,
  error?: string | null,
) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

export function Field({
  id,
  label,
  hint,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-ui font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-ui text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-ui text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export const controlClass =
  'w-full rounded-control border border-line-strong bg-surface-raised px-3 text-ink transition duration-200 placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-60 aria-[invalid=true]:border-danger'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }

export function Input({ className, invalid, ...rest }: InputProps) {
  return (
    <input
      className={cn(controlClass, 'h-10 text-body', className)}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean
  /** sm: 32 px tall, for toolbars. */
  controlSize?: 'md' | 'sm'
}

export function Select({
  className,
  invalid,
  controlSize = 'md',
  children,
  ...rest
}: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          controlClass,
          'appearance-none pr-9',
          controlSize === 'sm' ? 'h-8 text-ui' : 'h-10 text-body',
          className,
        )}
        aria-invalid={invalid || undefined}
        {...rest}
      >
        {children}
      </select>
      <Icon
        as={ChevronDown}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
      />
    </div>
  )
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean
}

export function Textarea({ className, invalid, ...rest }: TextareaProps) {
  return (
    <textarea
      className={cn(controlClass, 'min-h-28 py-2 text-body', className)}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  )
}

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  ref?: Ref<HTMLInputElement>
}

export function Checkbox({ className, ...rest }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      className={cn('size-4 accent-accent', className)}
      {...rest}
    />
  )
}
