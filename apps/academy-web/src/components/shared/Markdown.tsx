import type { ReactNode } from 'react'

/**
 * Renders the Academy lesson subset of Markdown (headings, lists, tables, fenced
 * code, bold, inline code) as React elements.
 *
 * Deliberately never emits raw HTML: block bodies come from the CMS, and an
 * allowlist parser keeps authored content from becoming a script injection path.
 */

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`)/

function inline(text: string, keyPrefix: string): ReactNode[] {
  return text
    .split(INLINE)
    .filter(Boolean)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={`${keyPrefix}-b${i}`} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        )
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={`${keyPrefix}-c${i}`}
            className="rounded bg-[rgba(212,175,55,0.10)] px-1.5 py-0.5 font-mono text-[0.85em] text-[#f0d98c]"
          >
            {part.slice(1, -1)}
          </code>
        )
      }
      return <span key={`${keyPrefix}-t${i}`}>{part}</span>
    })
}

type Block =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'code'; text: string }
  | { kind: 'table'; rows: string[][] }

function parse(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const body: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        body.push(lines[i])
        i += 1
      }
      i += 1 // closing fence
      blocks.push({ kind: 'code', text: body.join('\n') })
      continue
    }

    const heading = /^(#{2,6})\s+(.*)$/.exec(trimmed)
    if (heading) {
      blocks.push({ kind: 'heading', level: heading[1].length, text: heading[2] })
      i += 1
      continue
    }

    if (/^\|.*\|?\s*$/.test(trimmed) && trimmed.includes('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        const cells = lines[i]
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map(c => c.trim())
        if (!cells.every(c => /^:?-{2,}:?$/.test(c))) rows.push(cells)
        i += 1
      }
      blocks.push({ kind: 'table', rows })
      continue
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''))
        i += 1
      }
      blocks.push({ kind: 'list', ordered: false, items })
      continue
    }

    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''))
        i += 1
      }
      blocks.push({ kind: 'list', ordered: true, items })
      continue
    }

    const paragraph: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{2,6})\s/.test(lines[i].trim()) &&
      !/^[-*+]\s/.test(lines[i].trim()) &&
      !/^\d+[.)]\s/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].includes('|')
    ) {
      paragraph.push(lines[i].trim())
      i += 1
    }
    if (paragraph.length) blocks.push({ kind: 'paragraph', text: paragraph.join(' ') })
  }

  return blocks
}

export function Markdown({ source, className = '' }: { source: string; className?: string }) {
  return (
    <div className={`space-y-3.5 ${className}`}>
      {parse(source).map((block, index) => {
        const key = `blk-${index}`
        switch (block.kind) {
          case 'heading':
            return block.level === 2 ? (
              <h3 key={key} className="pt-2 text-base md:text-lg font-bold text-white tracking-tight">
                {inline(block.text, key)}
              </h3>
            ) : (
              <h4 key={key} className="pt-1 text-sm md:text-[15px] font-bold text-[#f0d98c] tracking-wide uppercase">
                {inline(block.text, key)}
              </h4>
            )
          case 'paragraph':
            return (
              <p key={key} className="text-sm md:text-[15px] leading-relaxed text-[#CFD9D4]">
                {inline(block.text, key)}
              </p>
            )
          case 'list':
            return block.ordered ? (
              <ol key={key} className="space-y-2 pl-5 list-decimal marker:text-[#d4af37] marker:font-mono marker:text-xs">
                {block.items.map((item, n) => (
                  <li key={`${key}-${n}`} className="text-sm md:text-[15px] leading-relaxed text-[#CFD9D4] pl-1">
                    {inline(item, `${key}-${n}`)}
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={key} className="space-y-2 pl-4">
                {block.items.map((item, n) => (
                  <li key={`${key}-${n}`} className="relative text-sm md:text-[15px] leading-relaxed text-[#CFD9D4] pl-3">
                    <span className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full bg-[#d4af37]/70" aria-hidden="true" />
                    {inline(item, `${key}-${n}`)}
                  </li>
                ))}
              </ul>
            )
          case 'code':
            return (
              <pre
                key={key}
                className="overflow-x-auto rounded-lg border border-[rgba(212,175,55,0.15)] bg-[#040907] p-3.5 text-[12.5px] leading-relaxed"
              >
                <code className="font-mono text-[#a8e6c9] whitespace-pre">{block.text}</code>
              </pre>
            )
          case 'table':
            return (
              <div key={key} className="overflow-x-auto rounded-lg border border-[rgba(212,175,55,0.15)]">
                <table className="w-full text-left text-[13px]">
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={`${key}-r${r}`} className={r === 0 ? 'bg-[rgba(212,175,55,0.08)]' : 'border-t border-[rgba(212,175,55,0.08)]'}>
                        {row.map((cell, c) => (
                          <td
                            key={`${key}-r${r}c${c}`}
                            className={`px-3 py-2 ${r === 0 ? 'font-bold text-[#f0d98c]' : 'text-[#CFD9D4]'}`}
                          >
                            {inline(cell, `${key}-r${r}c${c}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
        }
      })}
    </div>
  )
}
