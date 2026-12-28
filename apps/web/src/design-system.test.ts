import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/*
  Enforces the locks documented in styles.css. Tailwind silently drops classes
  it does not know, so a stray text-sm would render at the inherited size.
*/
const root = join(process.cwd(), 'src')
const sources = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
  .map((file) => ({ file, text: readFileSync(join(root, file), 'utf8') }))

const rules: Array<{ name: string; pattern: RegExp; allow?: string[] }> = [
  {
    name: 'type: named sizes only (text-ui, text-body, ...)',
    pattern:
      /\btext-(?:xs|sm|base|lg|[2-9]?xl|\[[\d.]+(?:px|r?em)\])(?![\w-])/g,
  },
  { name: 'type: sentence case', pattern: /\b(?:uppercase|tracking-\w+)\b/g },
  {
    name: 'icons: size and stroke come from ui/Icon',
    pattern: /strokeWidth/g,
    allow: ['components/ui/Icon.tsx'],
  },
  {
    name: 'borders: 1px only',
    pattern: /\bborder(?:-[xytblr])?-(?:[2-9]|\[\d+px\])(?![\w-])/g,
  },
  {
    name: 'borders: dashed means drop target',
    pattern: /\bborder-dashed\b/g,
    allow: ['components/uploads/MultiFileUpload.tsx'],
  },
  {
    name: 'shape: control, container, or full radius',
    pattern:
      /\brounded(?:-[trbl]{1,2})?(?:-(?:xs|sm|md|lg|\d?xl))?(?=[\s'"`])/g,
  },
  { name: 'layers: z-sticky or z-overlay', pattern: /(?<![\w-])z-\d+/g },
  {
    // Without a base column the track grows to its longest unbroken line and
    // the page scrolls sideways on phones.
    name: 'grids: responsive columns start from a base grid-cols',
    pattern:
      /(?<=['"`])(?=[^'"`]*\b(?:sm|md|lg|xl):grid-cols-)(?![^'"`]*(?<![:\w-])grid-cols-)[^'"`]*/g,
  },
  {
    name: 'spacing: 4px grid (6px icon gap and 2px nudges excepted)',
    pattern:
      /\b(?:space-[xy]-1\.5|(?:gap|space-[xy]|[pm][xytblr]?)-[2-9]\.5)\b/g,
  },
]

describe('design system locks', () => {
  it.each(rules)('$name', ({ pattern, allow = [] }) => {
    const violations = sources
      .filter(({ file }) => !allow.includes(relative('.', file)))
      .flatMap(({ file, text }) =>
        [...text.matchAll(pattern)].map((match) => `${file}: ${match[0]}`),
      )
    expect(violations).toEqual([])
  })
})
