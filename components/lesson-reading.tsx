'use client'

import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Lesson } from '@/lib/types'
import { CoverCloth } from '@/components/cover-cloth'
import ReadingBody, { ScriptureQuote } from '@/components/reading-body'
import { ReadingHeader } from '@/components/shared'

export default function LessonReading({ lesson }: { lesson: Lesson }) {
  const railRef = useRef<HTMLDivElement>(null)
  const [answered, setAnswered] = useState<string[]>([])

  // The rail is written through a ref in a rAF, so scrolling causes no React
  // render and no layout: only --progress and a composited transform change.
  useEffect(() => {
    const el = railRef.current
    if (!el) return
    let frame = 0
    const measure = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      el.style.setProperty('--progress', String(progress))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    measure()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const metadata = [lesson.sectionLabel, lesson.number && `Lesson ${lesson.number}`, lesson.week, lesson.duration]
    .filter(part => part && part.trim()).join(' · ')

  return (
    <div className="page-wrap lesson-page">
      <div className="reading-rail" ref={railRef} aria-hidden="true" />
      <ReadingHeader backHref="/classes" backLabel="Back to classes" title={<span className="reading-meta">Lesson</span>} />
      <main className="reading-body__content">
        <div className="reading-body__intro">
          <div className="reading-body__band" aria-hidden="true"><CoverCloth seed={lesson.id} variant="strip" /></div>
          <h1 className="reading-title">{lesson.title}</h1>
          {metadata && <p className="reading-meta">{metadata}</p>}
          {lesson.quote ? <ScriptureQuote text={lesson.quote} reference={lesson.reference} />
            : lesson.reference ? <p className="reading-meta">{lesson.reference}</p> : null}
        </div>
        <ReadingBody paragraphs={lesson.paragraphs} marginNote={lesson.marginNote} />

        {lesson.questions.length > 0 && (
          <section className="review-section reading-body__section" aria-labelledby="lesson-review-title">
            <h2 className="reading-body__heading" id="lesson-review-title">Make it yours</h2>
            <p className="reading-meta">These marks last only for this visit.</p>
            {lesson.questions.map((question, index) => {
              const isAnswered = answered.includes(question.id)
              return (
                <button type="button" className={`review-question reading-body__question${isAnswered ? ' answered' : ''}`}
                  key={question.id} aria-pressed={isAnswered}
                  onClick={() => setAnswered(current => current.includes(question.id)
                    ? current.filter(id => id !== question.id) : [...current, question.id])}>
                  <span className="review-question__mark" aria-hidden="true">{isAnswered ? <Check size={16} strokeWidth={1.8} aria-hidden="true" /> : index + 1}</span>
                  <span className="review-question__text">{question.text}</span>
                </button>
              )
            })}
          </section>
        )}

        {lesson.thoughts.length > 0 && (
          <section className="review-section reading-body__section" aria-labelledby="lesson-thoughts-title">
            <h2 className="reading-body__heading" id="lesson-thoughts-title">From the room</h2>
            {lesson.thoughts.map(thought => (
              <article className="reading-body__thought" key={thought.id}>
                <div className="reading-body__byline">
                  <span className="reading-body__author">{thought.name}</span>
                  <span className="reading-meta">{thought.timestamp}</span>
                </div>
                <p className="reading-body__thought-text">{thought.text}</p>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}
