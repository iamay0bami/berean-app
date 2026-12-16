'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import type { AppRole, PrayerPoint, Sermon } from '@/lib/types'
import { CoverCloth } from '@/components/cover-cloth'
import { Header } from '@/components/shared'
import { confirmPrayer } from '@/app/actions'

const PRAYER_ERROR = 'We could not record your prayer. Try again.'
type PrayerResult = { error?: string; ok?: boolean }

export default function SermonsView({ sermons, prayers, role }: { sermons: Sermon[]; prayers: PrayerPoint[]; role: AppRole | null }) {
  const [pendingIds, setPendingIds] = useState<string[]>([])
  const [results, setResults] = useState<Record<string, PrayerResult>>({})

  async function recordPrayer(id: string) {
    setPendingIds(current => [...current, id])
    setResults(current => ({ ...current, [id]: {} }))
    try {
      // confirmPrayer returns { error }; a dropped result here would look like the tap worked.
      const result = await confirmPrayer(id)
      setResults(current => ({ ...current, [id]: result.error ? { error: PRAYER_ERROR } : { ok: true } }))
    } catch {
      setResults(current => ({ ...current, [id]: { error: PRAYER_ERROR } }))
    } finally {
      setPendingIds(current => current.filter(pending => pending !== id))
    }
  }

  const sermonEmptyCopy = role === 'admin'
    ? 'No published sermon notes yet.'
    : 'No sermon notes yet. Notes appear here after your church admin publishes them.'

  return (
    <div className="page-wrap sermons-page">
      <Header />
      <main className="sermons-page__main">
        <h1 className="sermons-page__title">Sermons</h1>

        {sermons.length ? (
          <ul className="sermon-list">
            {sermons.map(sermon => {
              const meta = [sermon.date, sermon.speaker].filter(part => part.trim()).join(' · ')
              return (
                <li className="sermon-list__item" key={sermon.id}>
                  <Link className="sermon-card card card--borderless" href={`/sermons/${sermon.id}`}>
                    <div className="sermon-card__art" aria-hidden="true"><CoverCloth seed={sermon.id} variant="plate" /></div>
                    <div className="sermon-card__body">
                      {meta && <span className="sermon-card__meta">{meta}</span>}
                      {sermon.tag.trim() && <span className="sermon-card__tag">{sermon.tag}</span>}
                      <h2 className="sermon-card__title">{sermon.title}</h2>
                      {sermon.text.trim() && <span className="sermon-card__summary">{sermon.text}</span>}
                      <span className="sermon-card__cue">Read note <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="sermons-page__note">{sermonEmptyCopy}</p>
        )}

        <section className="sermons-page__prayers" id="prayer-points" aria-labelledby="prayer-points-title">
          <h2 className="sermons-page__section-title" id="prayer-points-title">Prayer points</h2>
          {prayers.length ? (
            <ul className="prayer-list">
              {prayers.map(prayer => {
                const pending = pendingIds.includes(prayer.id)
                const result = results[prayer.id]
                const status = pending ? 'Recording your prayer…' : result?.error ?? (result?.ok ? 'Prayer recorded.' : null)
                return (
                  <li className="prayer-item" key={prayer.id}>
                    <div className="prayer-item__body">
                      <p className="prayer-item__byline">
                        <span className="prayer-item__author">{prayer.name}</span>
                        <span className="prayer-item__time">{prayer.time}</span>
                      </p>
                      <p className="prayer-item__text" id={`prayer-${prayer.id}-text`}>{prayer.text}</p>
                      <button
                        className="btn btn--secondary prayer-item__action"
                        type="button"
                        aria-disabled={pending || undefined}
                        aria-busy={pending || undefined}
                        aria-describedby={`prayer-${prayer.id}-text`}
                        onClick={() => { if (!pending) recordPrayer(prayer.id) }}
                      >
                        {pending ? 'Recording…' : 'I’m praying'}
                      </button>
                    </div>
                    <div className="prayer-item__result" role="status" aria-live="polite" aria-atomic="true">
                      {status && <p className={`prayer-item__status${result?.error ? ' error' : ''}`}>{status}</p>}
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="sermons-page__note">No published prayer points yet.</p>
          )}
        </section>
      </main>
    </div>
  )
}
