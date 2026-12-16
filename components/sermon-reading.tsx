import { CoverCloth } from '@/components/cover-cloth'
import ReadingBody from '@/components/reading-body'
import { ReadingHeader } from '@/components/shared'
import type { Sermon } from '@/lib/types'

export default function SermonReading({ sermon }: { sermon: Sermon }) {
  const metadata = [sermon.detailDate, sermon.speaker, sermon.tag].filter(part => part.trim()).join(' · ')

  return (
    <div className="page-wrap sermons-page sermon-reading">
      <ReadingHeader backHref="/sermons" backLabel="Back to sermons" title={<span className="reading-meta">Sermon note</span>} />
      <main className="reading-body__content">
        <div className="reading-body__intro">
          <div className="reading-body__plate" aria-hidden="true"><CoverCloth seed={sermon.id} variant="plate" /></div>
          <h1 className="reading-title">{sermon.title}</h1>
          {metadata && <p className="reading-meta">{metadata}</p>}
        </div>
        {sermon.text.trim() && <p className="reading-body__summary">{sermon.text}</p>}
        <ReadingBody paragraphs={sermon.paragraphs} marginNote={sermon.marginNote} />
        {sermon.closing.trim() && <p className="reading-body__closing">{sermon.closing}</p>}
      </main>
    </div>
  )
}
