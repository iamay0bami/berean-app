// sermons.date is a date-only column. Parsing and formatting it in UTC keeps the
// stored day stable no matter which timezone the rendering host runs in.
const SHORT_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const LONG_DATE = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

function parseDateOnly(value: string | null | undefined) {
  if (typeof value !== 'string' || !DATE_ONLY.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const calendarDay = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return calendarDay ? date : null
}

export function formatSermonDates(storedDate: string | null | undefined, storedDetailDate: string | null | undefined) {
  const date = parseDateOnly(storedDate)
  const detail = storedDetailDate?.trim()
  return {
    date: date ? SHORT_DATE.format(date) : '',
    detailDate: detail || (date ? LONG_DATE.format(date) : ''),
  }
}
