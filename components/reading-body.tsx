import { Fragment } from 'react'
import { marginNoteAfter, parseReadingBlocks, type ReadingBlock } from '@/lib/reading-blocks'

export function ScriptureQuote({ text, reference }: { text: string; reference?: string }) {
  return (
    <blockquote className="reading-body__scripture">
      <p className="reading-deck--scripture reading-body__quote">{text}</p>
      {reference && <cite className="reading-meta reading-body__citation">{reference}</cite>}
    </blockquote>
  )
}

function Block({ block }: { block: ReadingBlock }) {
  switch (block.type) {
    case 'heading': return <h2 className="reading-body__heading">{block.text}</h2>
    case 'subheading': return <h3 className="reading-body__subheading">{block.text}</h3>
    case 'scripture': return <ScriptureQuote text={block.text} reference={block.reference} />
    case 'list': {
      const items = block.items.map((item, index) => <li className="reading-body__item" key={index}>{item.text}</li>)
      return block.ordered
        ? <ol className="reading-body__list reading-body__list--ordered" start={block.start}>{items}</ol>
        : <ul className="reading-body__list reading-body__list--unordered">{items}</ul>
    }
    case 'paragraph': return block.text.trim() ? <p className="reading-body__paragraph">{block.text}</p> : null
  }
}

export default function ReadingBody({ paragraphs, marginNote }: { paragraphs: string[]; marginNote?: string }) {
  const blocks = parseReadingBlocks(paragraphs)
  const noteIndex = marginNoteAfter(blocks)
  const note = marginNote?.trim() ? (
    <aside className="reading-body__note" aria-label="A thought to carry">
      <p className="margin-note__label">A thought to carry</p>
      <p className="margin-note__text">{marginNote}</p>
    </aside>
  ) : null
  return (
    <div className="reading-body">
      {blocks.map((block, index) => (
        <Fragment key={index}>
          <Block block={block} />
          {index === noteIndex && note}
        </Fragment>
      ))}
      {blocks.length === 0 && note}
    </div>
  )
}
