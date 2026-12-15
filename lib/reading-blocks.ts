/** Source ranges cover every input character exactly once, including separators.
 * `start`/`end` are UTF-16 offsets; `index` and `line` are zero-based. */
export interface ReadingSource {
  index: number
  line: number
  start: number
  end: number
}

interface SourcedBlock { sources: ReadingSource[] }
export type ReadingBlock =
  | (SourcedBlock & { type: 'heading' | 'subheading' | 'paragraph'; text: string })
  | (SourcedBlock & { type: 'scripture'; text: string; reference: string })
  | (SourcedBlock & { type: 'list'; ordered: boolean; start: number; items: { text: string }[] })

interface Line { text: string; source: ReadingSource }
const unordered = (text: string) => /^[-*•]\s+(.+)$/u.exec(text.trim())
const ordered = (text: string) => /^(\d+)([.)])\s+(.+)$/u.exec(text.trim())
const explicitHeading = (text: string) => /^(##|###)\s+(\S.*)$/u.exec(text.trim())
const scripture = (text: string) => /^\[Scripture:\s*([^\]\r\n]+)\]$/u.exec(text.trim())
const short = (text: string) => Array.from(text).length <= 80 && text.split(/\s+/u).length <= 8
const listPrefix = (text: string) => /^(?:[-*•]|\d+[.)])(?:\s|$)/u.test(text)
const unsupportedPrefix = (text: string) => /^[#<\[]/u.test(text)
const caps = (text: string) => short(text) && !unsupportedPrefix(text) && !listPrefix(text) && !/[.!?…:;。！？]$/u.test(text)
  && text === text.toUpperCase() && text !== text.toLowerCase()
const label = (text: string) => short(text) && !unsupportedPrefix(text) && !listPrefix(text) && /^\S.*:$/u.test(text)

/** Deliberately not Markdown/HTML: only this small authored plain-text grammar. */
export function parseReadingBlocks(paragraphs: string[]): ReadingBlock[] {
  const lines: Line[] = []
  paragraphs.forEach((text, index) => {
    let line = 0
    for (const match of text.matchAll(/([^\r\n]*)(?:\r\n|\r|\n|$)/g)) {
      if (!match[0] && text.length > 0) continue
      const start = match.index ?? 0
      lines.push({ text: match[1], source: { index, line: line++, start, end: start + match[0].length } })
    }
  })
  const entryLists = new Map<number, boolean>()
  for (const line of lines) {
    if (line.text.trim()) entryLists.set(line.source.index,
      (entryLists.get(line.source.index) ?? true) && Boolean(unordered(line.text) || ordered(line.text)))
  }
  const listEntries = new Set([...entryLists].filter(([, onlyLists]) => onlyLists).map(([index]) => index))
  const blocks: ReadingBlock[] = []
  let pending: ReadingSource[] = []
  let hasHeading = false

  function add(block: ReadingBlock) {
    block.sources.unshift(...pending)
    pending = []
    blocks.push(block)
    if (block.type === 'heading') hasHeading = true
  }
  function sources(start: number, end: number) { return lines.slice(start, end).map(line => line.source) }
  function followsContent(index: number) {
    const next = lines.slice(index + 1).find(line => line.text.trim())?.text.trim()
    return Boolean(next && !explicitHeading(next) && !caps(next) && !label(next))
  }
  function startsIsolatedBlock(index: number) {
    const current = lines[index]
    if (current.source.line === 0) return true
    const previous = lines[index - 1]
    return previous?.source.index === current.source.index && !previous.text.trim()
  }
  function heading(index: number): 'heading' | 'subheading' | undefined {
    const text = lines[index].text.trim(), explicit = explicitHeading(text)
    if (explicit) return explicit[1] === '##' || !hasHeading ? 'heading' : 'subheading'
    if (!startsIsolatedBlock(index)) return undefined
    if (caps(text) && followsContent(index)) return 'heading'
    if (hasHeading && label(text)) return 'subheading'
  }
  function quoteEnd(index: number) {
    const ref = scripture(lines[index].text)
    if (!ref?.[1].trim()) return index + 1
    let end = index + 1
    while (end < lines.length && lines[end].source.index === lines[index].source.index && lines[end].text.trim()) end++
    return end
  }
  function listEnd(index: number, numbered: boolean) {
    const first = numbered ? ordered(lines[index].text) : unordered(lines[index].text)
    if (!first || (numbered && !Number.isSafeInteger(Number(first[1])))) return index
    let end = index + 1
    while (end < lines.length) {
      const previous = lines[end - 1], next = lines[end]
      if (next.source.index !== previous.source.index && !(listEntries.has(previous.source.index) && listEntries.has(next.source.index))) break
      const item = numbered ? ordered(next.text) : unordered(next.text)
      if (!item || (numbered && (item[2] !== first[2] || Number(item[1]) !== Number(first[1]) + end - index))) break
      end++
    }
    return numbered && end - index < 2 ? index : end
  }
  function structural(index: number) {
    // Explicit headings remain standalone anywhere. Every other structure begins
    // only at an entry boundary or directly after a blank line, so prose that
    // happens to contain CAPS, labels or list-like lines stays one paragraph.
    if (explicitHeading(lines[index].text)) return true
    return startsIsolatedBlock(index)
      && (heading(index) || quoteEnd(index) > index + 1 || unordered(lines[index].text) || listEnd(index, true) > index)
  }

  for (let index = 0; index < lines.length;) {
    const text = lines[index].text.trim()
    if (!text) {
      const last = blocks[blocks.length - 1]
      if (last) last.sources.push(lines[index].source)
      else pending.push(lines[index].source)
      index++
      continue
    }
    const level = heading(index)
    if (level) {
      const marker = explicitHeading(text)
      add({ type: level, text: marker ? marker[2] : text, sources: sources(index, index + 1) })
      index++
      continue
    }
    const endQuote = quoteEnd(index)
    if (endQuote > index + 1) {
      add({ type: 'scripture', reference: scripture(text)![1].trim(), text: lines.slice(index + 1, endQuote).map(line => line.text).join('\n'), sources: sources(index, endQuote) })
      index = endQuote
      continue
    }
    const numbered = !unordered(text), endList = listEnd(index, numbered)
    if (endList > index) {
      add({ type: 'list', ordered: numbered, start: numbered ? Number(ordered(text)![1]) : 1,
        items: lines.slice(index, endList).map(line => ({ text: numbered ? ordered(line.text)![3] : unordered(line.text)![1] })), sources: sources(index, endList) })
      index = endList
      continue
    }
    let end = index + 1
    while (end < lines.length && lines[end].source.index === lines[index].source.index && lines[end].text.trim() && !structural(end)) end++
    add({ type: 'paragraph', text: lines.slice(index, end).map(line => line.text).join('\n'), sources: sources(index, end) })
    index = end
  }
  // Whitespace-only bodies are recorded losslessly but never painted as empty paragraphs.
  if (pending.length) add({ type: 'paragraph', text: '', sources: [] })
  return blocks
}

/** Note follows prose, never interrupts a list/quote, and survives an empty body. */
export function marginNoteAfter(blocks: ReadingBlock[]): number {
  const prose = blocks.map((block, index) => block.type === 'paragraph' && block.text.trim() ? index : -1).filter(index => index >= 0)
  return prose[1] ?? prose[0] ?? blocks.length - 1
}
