import type { ClerkProvider } from '@clerk/tanstack-react-start'
import type { ComponentProps } from 'react'

type Appearance = NonNullable<
  ComponentProps<typeof ClerkProvider>['appearance']
>

const fontFamily = "'Source Sans 3', ui-sans-serif, system-ui, sans-serif"

/**
 * Clerk components read the app's design tokens (through the --auth-* aliases
 * in styles.css), so they follow light/dark mode with the rest of the UI. Clerk's
 * styles live in the `clerk` CSS layer (declared in styles.css) so Tailwind
 * utilities in `elements` can override them.
 */
export const clerkAppearance: Appearance = {
  cssLayerName: 'clerk',
  variables: {
    colorPrimary: 'var(--auth-accent)',
    colorPrimaryForeground: 'var(--auth-accent-ink)',
    colorBackground: 'var(--auth-surface-raised)',
    colorForeground: 'var(--auth-ink)',
    colorMutedForeground: 'var(--auth-ink-muted)',
    colorMuted: 'var(--auth-surface-sunken)',
    colorNeutral: 'var(--auth-ink)',
    colorInput: 'var(--auth-surface-raised)',
    colorInputForeground: 'var(--auth-ink)',
    colorBorder: 'var(--auth-line-strong)',
    colorRing: 'var(--auth-accent)',
    colorDanger: 'var(--auth-danger)',
    colorSuccess: 'var(--auth-success)',
    colorWarning: 'var(--auth-warning)',
    borderRadius: '0.5rem',
    fontFamily,
    fontFamilyButtons: fontFamily,
  },
}

const authInput =
  'h-10 max-h-none border border-line-strong bg-surface-raised text-body text-ink shadow-none placeholder:text-ink-muted focus:border-accent focus:ring-2 focus:ring-accent/30 aria-[invalid=true]:border-danger'

/** Lets <SignIn>/<SignUp> fill the AuthLayout column instead of floating. */
export const authCardAppearance: Appearance = {
  elements: {
    rootBox: 'w-full',
    cardBox:
      'w-full max-w-none rounded-container border border-line shadow-none',
    card: 'panel-pad shadow-none',
    headerTitle: 'font-title text-page font-semibold',
    headerSubtitle: 'text-body text-ink-muted',
    // Clerk draws control outlines at about 11% opacity and 32px tall. These
    // match ui/Field.tsx and ui/Button.tsx.
    formFieldLabel: 'text-ui font-semibold text-ink',
    formFieldInput: authInput,
    otpCodeFieldInput: authInput,
    formButtonPrimary:
      'h-10 bg-accent text-ui font-semibold text-accent-ink shadow-none after:hidden hover:bg-accent-hover',
    socialButtonsBlockButton:
      'h-10 border border-line-strong bg-surface-raised text-ui font-semibold text-ink shadow-none hover:border-accent hover:text-accent',
    socialButtonsBlockButtonText: 'text-ui font-semibold',
    dividerLine: 'bg-line',
    dividerText: 'text-ui text-ink-muted',
    footerActionText: 'text-ui text-ink-muted',
    footerActionLink:
      'text-ui font-semibold text-accent hover:text-accent-hover',
  },
}
