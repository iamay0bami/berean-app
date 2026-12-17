type ReadingLoadingVariant = 'lesson' | 'sermon-detail'

const READING_LOADING_STATUS: Record<ReadingLoadingVariant, string> = {
  lesson: 'Loading lesson…',
  'sermon-detail': 'Loading sermon…',
}

/** Static server-compatible fallback: fixed initial reading geometry, never route, session or content data. */
export function ReadingLoading({ variant }: { variant: ReadingLoadingVariant }) {
  const sermon = variant === 'sermon-detail'
  return (
    <div className={`page-wrap ${sermon ? 'sermons-page' : 'lesson-page'} reading-skeleton reading-skeleton--${variant}`}>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{READING_LOADING_STATUS[variant]}</p>
      <main aria-busy="true">
        <div className="reading-skeleton__geometry" aria-hidden="true" inert>
          <div className="reading-skeleton__header">
            <span className="skeleton-block reading-skeleton__icon" />
            <span className="reading-header__title reading-skeleton__header-title">
              <span className="skeleton-block reading-skeleton__header-title-line" />
            </span>
            <span className="reading-header__slot" />
          </div>
          <div className="reading-body__content">
            <div className="reading-body__intro">
              {sermon
                ? <div className="reading-body__plate" />
                : <div className="skeleton-block reading-body__band" />}
              <div className="reading-title reading-skeleton__title">
                <span className="skeleton-block reading-skeleton__title-line" />
                {sermon && <span className="skeleton-block reading-skeleton__title-line reading-skeleton__title-line--short" />}
              </div>
              <div className="reading-meta reading-skeleton__meta">
                <span className="skeleton-block reading-skeleton__meta-line" />
                {sermon && <span className="skeleton-block reading-skeleton__meta-line reading-skeleton__meta-line--short" />}
              </div>
              {!sermon && (
                <div className="reading-body__scripture">
                  <div className="reading-skeleton__quote">
                    <span className="skeleton-block reading-skeleton__quote-line" />
                  </div>
                  <div className="reading-meta reading-skeleton__citation">
                    <span className="skeleton-block reading-skeleton__citation-line" />
                  </div>
                </div>
              )}
            </div>
            {sermon && (
              <div className="reading-body__summary reading-skeleton__summary">
                <span className="skeleton-block reading-skeleton__summary-line" />
                <span className="skeleton-block reading-skeleton__summary-line reading-skeleton__summary-line--short" />
              </div>
            )}
            <div className="reading-body">
              <div className="reading-skeleton__lines">
                <span className="skeleton-block reading-skeleton__line" />
                <span className="skeleton-block reading-skeleton__line" />
                <span className="skeleton-block reading-skeleton__line reading-skeleton__line--short" />
              </div>
              <div className="reading-skeleton__lines">
                <span className="skeleton-block reading-skeleton__line" />
                <span className="skeleton-block reading-skeleton__line reading-skeleton__line--short" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

/** Static sermons-index geometry: heading block, card shapes and the Prayer points heading block only. */
export function SermonsIndexLoading() {
  return (
    <div className="page-wrap sermons-page sermons-skeleton">
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">Loading sermons…</p>
      <main aria-busy="true">
        <div className="sermons-skeleton__geometry" aria-hidden="true" inert>
          <div className="topbar">
            <span className="brand-mark">
              <span className="brand-glyph skeleton-block" />
              <span className="skeleton-block sermons-skeleton__brand" />
            </span>
            <span className="skeleton-block sermons-skeleton__toggle" />
          </div>
          <div className="sermons-page__main">
            <div className="skeleton-block sermons-page__title sermons-skeleton__title" />
            <div className="sermon-list">
              {[0, 1].map(index => (
                <div className="sermon-list__item" key={index}>
                  <div className="card card--borderless sermons-skeleton__card">
                    <div className="sermon-card__art" />
                    <div className="sermon-card__body">
                      <div className="sermons-skeleton__meta">
                        <span className="skeleton-block sermons-skeleton__meta-line" />
                      </div>
                      <div className="sermons-skeleton__tag">
                        <span className="skeleton-block sermons-skeleton__tag-line" />
                      </div>
                      <div className="sermons-skeleton__card-title">
                        <span className="skeleton-block sermons-skeleton__card-title-line" />
                      </div>
                      <div className="sermons-skeleton__summary">
                        <span className="skeleton-block sermons-skeleton__line" />
                        <span className="skeleton-block sermons-skeleton__line sermons-skeleton__line--short" />
                      </div>
                      <div className="sermons-skeleton__cue">
                        <span className="skeleton-block sermons-skeleton__cue-line" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="sermons-page__prayers">
              <div className="skeleton-block sermons-page__section-title sermons-skeleton__heading" />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
