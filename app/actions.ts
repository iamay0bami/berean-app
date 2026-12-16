'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { LESSON_HAS_INSIGHTS } from '@/lib/messages'
import { normalizeHumanText, normalizeHumanTextArray, normalizeOptionalHumanText } from '@/lib/text'
import type { ClassLeader } from '@/lib/types'

const GENERIC_SIGN_IN_ERROR = 'Invalid email/username or password'
const CONFIRM_EMAIL_ERROR = 'Please confirm your email before signing in — check your inbox.'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DUMMY_RESOLUTION_EMAIL = 'no-such-account@example.com'
const USERNAME_PATTERN = /^[a-z][a-z0-9_]{2,19}$/
const USERNAME_FORMAT_ERROR = 'Usernames are 3–20 characters, start with a letter, and use only lowercase letters, numbers, and underscores.'
const USERNAME_TAKEN_ERROR = 'That username is already taken.'
const NAME_ERROR = 'Name must be between 1 and 80 characters.'
const ACCOUNT_SAVE_ERROR = "We couldn't save your changes. Try again."
const PASSWORD_CHANGE_ERROR = "We couldn't change your password. Try again."
const SESSION_EXPIRED_ERROR = 'Your session has expired. Sign in again.'
const REAUTHENTICATION_ERROR_CODES = new Set([
  'reauth_nonce_missing',
  'reauthentication_needed',
  'reauthentication_not_valid',
])

type ActionResult = { error: string | null; message?: string }
type PublicError = { code?: string; message?: string } | null

function accountError(error: PublicError) {
  const message = error?.message?.toLowerCase() ?? ''
  if (error?.code === '23505' || message.includes('username already taken')) return USERNAME_TAKEN_ERROR
  if (message.includes('invalid username')) return USERNAME_FORMAT_ERROR
  if (message.includes('invalid name')) return NAME_ERROR
  return ACCOUNT_SAVE_ERROR
}

function isWrongPassword(error: PublicError) {
  const message = error?.message?.toLowerCase() ?? ''
  return error?.code === 'invalid_credentials' || message.includes('invalid login credentials')
}

function isReauthenticationError(error: PublicError) {
  const code = error?.code ?? ''
  const message = error?.message?.toLowerCase() ?? ''
  return REAUTHENTICATION_ERROR_CODES.has(code) || message.includes('reauthentication') || message.includes('nonce')
}

function signInError(error: { message?: string; code?: string } | null) {
  if (error) {
    // GoTrue validates the password BEFORE the confirmation check, so this
    // error can only surface to someone who already knows the correct
    // password — showing a distinct message does not create an oracle.
    if (error.code === 'email_not_confirmed' || error.message?.includes('Email not confirmed')) return CONFIRM_EMAIL_ERROR
    return GENERIC_SIGN_IN_ERROR
  }
  return null
}

export async function signInWithIdentifier(identifier: string, password: string): Promise<{ error: string | null }> {
  const value = identifier.trim()
  if (!value || !password) return { error: GENERIC_SIGN_IN_ERROR }
  // Every signInWithPassword below MUST use this cookie-bound SSR client —
  // it is the only one whose cookie store persists the session across the
  // server action. The service-role client is used ONLY for the
  // resolve_username_email lookup and never signs a user in.
  const supabase = await createClient()
  async function attempt(email: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error
  }
  if (EMAIL_PATTERN.test(value)) {
    return { error: signInError(await attempt(value)) }
  }
  const { data: email } = await createServiceClient().rpc('resolve_username_email', { p_username: value })
  if (email && typeof email === 'string') {
    return { error: signInError(await attempt(email)) }
  }
  // Timing-normalization fallback for an unresolvable username: burn one
  // throwaway sign-in attempt. GoTrue's unknown-email path returns without a
  // bcrypt compare, so this equalizes request-level timing but NOT bcrypt
  // cost; a fully equal approach would require a server-side hash burn.
  await attempt(DUMMY_RESOLUTION_EMAIL)
  return { error: GENERIC_SIGN_IN_ERROR }
}

// Throws, and is caught by every caller below. The message is user-facing: an
// expired session is the most common failure on these paths, and "Authentication
// required" told the member nothing they could act on.
async function userClient() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Your session has expired. Sign in again.')
  return { supabase, user }
}

// The actions below used to throw; Next.js redacts a thrown Server Action message in production, so they
// return `{ error }` like the newer half of this file already does. UPDATE and DELETE
// additionally chain `.select('id')`: RLS filters those silently and reports zero rows
// as success, which is exactly the lie this batch exists to remove.
const WRITE_DENIED_THOUGHT = "You can't change this thought."
const WRITE_DENIED_DISCUSSION = "You can't change this discussion."
const WRITE_DENIED_REPLY = "You can't change this reply."
const WRITE_DENIED_SERMON = "You can't publish this sermon."
const WRITE_DENIED_PRAYER_POINT = "You can't publish this prayer point."

function requireText(value: string) {
  const text = normalizeHumanText(value)
  if (!text) throw new Error('Text is required')
  return text
}

export async function createInsight(lessonId: string, text: string, questionId?: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('insights').insert({ lesson_id: lessonId, question_id: questionId ?? null, author_id: user.id, text: requireText(text) })
    if (error) return { error: error.message }
    revalidatePath(`/classes/${lessonId}`)
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to save your thought.' }
  }
}

export async function updateInsight(id: string, text: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('insights').update({ text: requireText(text), updated_at: new Date().toISOString() }).eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_THOUGHT }
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to update this thought.' }
  }
}

export async function deleteInsight(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('insights').delete().eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_THOUGHT }
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to delete this thought.' }
  }
}

export async function createDiscussion(text: string, topicId?: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('discussions').insert({ author_id: user.id, topic_id: topicId ?? null, text: requireText(text) })
    if (error) return { error: error.message }
    revalidatePath('/discuss')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to post your thought.' }
  }
}

export async function updateDiscussion(id: string, text: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('discussions').update({ text: requireText(text), updated_at: new Date().toISOString() }).eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_DISCUSSION }
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to update this discussion.' }
  }
}

export async function deleteDiscussion(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('discussions').delete().eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_DISCUSSION }
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to delete this discussion.' }
  }
}

export async function createDiscussionReply(discussionId: string, text: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('discussion_replies').insert({ discussion_id: discussionId, author_id: user.id, text: requireText(text) })
    if (error) return { error: error.message }
    revalidatePath('/discuss')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to post your reply.' }
  }
}

export async function updateDiscussionReply(id: string, text: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('discussion_replies').update({ text: requireText(text), updated_at: new Date().toISOString() }).eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_REPLY }
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to update this reply.' }
  }
}

export async function deleteDiscussionReply(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('discussion_replies').delete().eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_REPLY }
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to delete this reply.' }
  }
}

export async function createPrayerPoint(text: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('prayer_points').insert({ author_id: user.id, text: requireText(text), status: 'draft' })
    if (error) return { error: error.message }
    revalidatePath('/sermons')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to save this prayer point.' }
  }
}

export async function confirmPrayer(prayerPointId: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    // A plain insert, not an upsert: `ON CONFLICT DO UPDATE` would need an UPDATE
    // policy, and prayer_confirmations deliberately has only SELECT/INSERT/DELETE.
    // A repeat tap hits the composite primary key (23505) and is a no-op success.
    const { error } = await supabase.from('prayer_confirmations').insert({ prayer_point_id: prayerPointId, user_id: user.id })
    if (error && error.code !== '23505') return { error: error.message }
    revalidatePath('/sermons')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to record your prayer.' }
  }
}

// Deliberately no `.select('id')` zero-row guard: un-confirming is a toggle, and a
// delete that removes nothing because the row is already gone is the desired end state.
export async function removePrayerConfirmation(prayerPointId: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('prayer_confirmations').delete().eq('prayer_point_id', prayerPointId).eq('user_id', user.id)
    if (error) return { error: error.message }
    revalidatePath('/sermons')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to remove your prayer.' }
  }
}

export async function updateOwnAccount(name: string, username: string): Promise<ActionResult> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: SESSION_EXPIRED_ERROR }

    const normalizedName = normalizeHumanText(name)
    const normalizedUsername = username.trim().toLowerCase()
    const nameLength = Array.from(normalizedName).length
    if (nameLength < 1 || nameLength > 80) return { error: NAME_ERROR }

    const { data: current, error: readError } = await supabase
      .from('profiles')
      .select('name,username')
      .eq('id', user.id)
      .maybeSingle()
    if (readError) return { error: ACCOUNT_SAVE_ERROR }
    if (!current) return { error: 'Your profile is still being set up. Try again shortly.' }

    const currentName = normalizeHumanText(current.name ?? '')
    const currentUsername = (current.username ?? '').trim().toLowerCase()
    if (normalizedUsername !== currentUsername && normalizedUsername && !USERNAME_PATTERN.test(normalizedUsername)) {
      return { error: USERNAME_FORMAT_ERROR }
    }
    if (normalizedName === currentName && normalizedUsername === currentUsername) {
      return { error: 'No changes to save.' }
    }

    const { error } = await supabase.rpc('update_own_account', {
      new_name: normalizedName,
      new_username: normalizedUsername,
    })
    if (error) return { error: accountError(error) }

    revalidatePath('/profile')
    revalidatePath('/profile/settings/account')
    return { error: null, message: 'Changes saved.' }
  } catch {
    return { error: ACCOUNT_SAVE_ERROR }
  }
}

export async function changePassword(current: string, next: string, confirm: string): Promise<ActionResult> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user?.email) return { error: SESSION_EXPIRED_ERROR }

    if (!current) return { error: 'Enter your current password.' }
    if (!next) return { error: 'Enter a new password.' }
    if (next.length < 6) return { error: 'Password must be at least 6 characters.' }
    if (!confirm) return { error: 'Confirm your new password.' }
    if (next !== confirm) return { error: 'Passwords do not match.' }

    const { error: verificationError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: current,
    })
    if (verificationError) {
      // Code/status make live reauthentication requirements observable without exposing credentials or identity.
      console.error('[changePassword:verification]', verificationError.code, verificationError.status)
      return { error: isWrongPassword(verificationError) ? 'Current password is incorrect.' : PASSWORD_CHANGE_ERROR }
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: next })
    if (updateError) {
      console.error(isReauthenticationError(updateError) ? '[changePassword:reauthentication]' : '[changePassword:update]', updateError.code, updateError.status)
      if (updateError.code === 'weak_password') return { error: 'That password is too easy to guess. Choose a stronger one.' }
      if (updateError.code === 'same_password') return { error: 'Choose a password different from your current one.' }
      return { error: PASSWORD_CHANGE_ERROR }
    }
    return { error: null, message: 'Password changed. You can also sign out other devices below.' }
  } catch {
    return { error: PASSWORD_CHANGE_ERROR }
  }
}

export async function signOutOtherDevices(): Promise<ActionResult> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return { error: SESSION_EXPIRED_ERROR }
    const { error } = await supabase.auth.signOut({ scope: 'others' })
    if (error) return { error: "We couldn't sign out other devices. Try again." }
    return { error: null, message: 'Other devices signed out.' }
  } catch {
    return { error: "We couldn't sign out other devices. Try again." }
  }
}

export async function signOut(): Promise<ActionResult> {
  let failed: string | null = null
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) failed = SESSION_EXPIRED_ERROR
    else {
      const { error } = await supabase.auth.signOut()
      if (error) failed = "We couldn't sign you out. Try again."
    }
  } catch {
    failed = "We couldn't sign you out. Try again."
  }
  if (failed) return { error: failed }
  redirect('/auth/sign-in')
}

const CLASS_SLUG_FALLBACK = 'class'
const LESSON_SLUG_FALLBACK = 'lesson'

// An UPDATE or DELETE filtered out by RLS returns NO error and affects zero rows —
// PostgREST reports the silence as success. Every lesson write therefore chains
// .select('id') and checks the row count, or a caller who can read a lesson but not
// write it would see "Saved" while nothing changed. Do not remove these guards.
const WRITE_DENIED = "You can't change this lesson."
const WRITE_DENIED_QUESTIONS = "You can't change this lesson's questions."
// The class twin of WRITE_DENIED, for the same reason. updateClass and deactivateClass predate
// the guard and check no row count, so this is the first class write that does.
const WRITE_DENIED_CLASS = "You can't change this class."
// Returned both by deleteClass's pre-check and by its 23503 mapping, so the two paths that mean
// "this class still has lessons" cannot drift into saying different things.
const CLASS_HAS_LESSONS = 'This class has lessons. Deactivate it instead.'

// Static routes that sit beside a dynamic segment, so a slug equal to one of them would
// be shadowed by the static page and become unreachable:
//   manage -> /classes/manage         (the leader's class page, not the lesson)
//   new    -> /author/lessons/new     (the create form, so the lesson could never be edited)
// Lesson ids come from author-typed titles, so this is reachable by typing "Manage" or
// "New". Add an entry here whenever a new static route appears beside a dynamic one.
const RESERVED_SLUGS = new Set(['new', 'manage'])

// JS twin of handle_new_user()'s `regexp_replace(lower(org_name), '[^a-z0-9]+', '-', 'g')`.
function slugify(value: string, fallback: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fallback
}

function randomSuffix() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 6)
}

function revalidateClassPaths() {
  revalidatePath('/home')
  revalidatePath('/classes')
  revalidatePath('/class/[classId]', 'page')
}

// Lesson writes refresh authoring, the individual reader, every class detail that
// may gain or lose the lesson, and the Home/Classes summaries.
function revalidateLessonPaths(id: string) {
  revalidatePath('/author/lessons')
  revalidatePath(`/author/lessons/${id}`)
  revalidatePath(`/classes/${id}`)
  revalidateClassPaths()
}

export type LessonInput = {
  class_id: string; week: string; number: string; title: string; excerpt: string; duration: string
  section_label: string; quote: string; reference: string; paragraphs: string[]; margin_note: string
}

// Shared by createLesson and updateLesson so the two can never drift. updateLesson takes
// the full LessonInput, not a Partial, precisely so this can promise the required fields.
//
// lessons has no nullable text column — excerpt, duration, section_label, quote,
// reference and margin_note are all `not null default ''` (0001) — so a blank optional
// field is stored as '' and there is no null-vs-'' decision to make. That is the
// opposite of classes.description, which is nullable and normalised to null.
function validateLessonInput(input: LessonInput): { error: string } | { error: null; fields: LessonInput } {
  const classId = input.class_id.trim()
  if (!classId) return { error: 'A class is required.' }
  const title = normalizeHumanText(input.title)
  if (!title) return { error: 'A title is required.' }
  const week = normalizeHumanText(input.week)
  if (!week) return { error: 'A week is required.' }
  const number = input.number.trim()
  if (!number) return { error: 'A lesson number is required.' }
  // lessons.number is text and the list orders by it, so the stored value has to be exactly
  // two digits. Anything else sorts wrongly and silently: "003" before "01", "0" before
  // "01", "3a" anywhere. The form's min/max already bound this; the action is the boundary
  // that enforces it, and stripping the leading zeros here is what closes the "003" hole.
  if (!/^\d{1,2}$/.test(number) || parseInt(number, 10) < 1) return { error: 'Lesson numbers run from 1 to 99.' }
  const paragraphs = normalizeHumanTextArray(input.paragraphs)
  if (!paragraphs.length) return { error: 'At least one paragraph is required.' }
  return {
    error: null,
    fields: {
      class_id: classId,
      week,
      number: String(parseInt(number, 10)).padStart(2, '0'),
      title,
      excerpt: normalizeHumanText(input.excerpt),
      duration: normalizeHumanText(input.duration),
      section_label: normalizeHumanText(input.section_label),
      quote: normalizeHumanText(input.quote),
      reference: normalizeHumanText(input.reference),
      paragraphs,
      margin_note: normalizeHumanText(input.margin_note),
    },
  }
}

// Lesson ids are slugs of the title, not caller-supplied: lessons.id is a plain text
// primary key with no default, the same shape classes.id already has. The loop ports
// createClass's exactly — on a 23505 collision retry with a random suffix (53 + '-' + 6
// = the same 60-char ceiling), capped at 5 attempts. Ids are unique globally rather than
// per class, so two classes may not both hold a lesson titled "Grace".
//
// created_by is NOT NULL with no default and lessons_leader_insert requires it to equal
// auth.uid(), so the insert must send it. Only 23505 retries, so an RLS denial on INSERT
// (which does raise, unlike UPDATE/DELETE) returns its message instead of being misread
// as a collision.
export async function createLesson(input: LessonInput): Promise<{ error: string | null; id: string | null }> {
  try {
    const checked = validateLessonInput(input)
    if (checked.error !== null) return { error: checked.error, id: null }
    const { supabase, user } = await userClient()
    const baseSlug = slugify(checked.fields.title, LESSON_SLUG_FALLBACK)
    // A reserved slug skips the bare attempt entirely, so "New" is stored as new-a1b2c3
    // rather than being tried as `new` and shadowed by /author/lessons/new.
    let candidate = RESERVED_SLUGS.has(baseSlug) ? `${baseSlug.slice(0, 53)}-${randomSuffix()}` : baseSlug.slice(0, 60)
    for (let attempts = 0; attempts <= 5; attempts++) {
      const { data, error } = await supabase
        .from('lessons')
        .insert({ ...checked.fields, id: candidate, created_by: user.id, status: 'draft' })
        .select('id')
        .maybeSingle()
      if (!error) {
        const id = (data as { id: string } | null)?.id ?? candidate
        revalidateLessonPaths(id)
        return { error: null, id }
      }
      if (error.code !== '23505') return { error: error.message, id: null }
      candidate = `${baseSlug.slice(0, 53)}-${randomSuffix()}`
    }
    return { error: 'Could not create lesson.', id: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to create this lesson.', id: null }
  }
}

// Editable fields only — status is deliberately absent, so "Save draft" can never
// silently unpublish a published lesson. created_by is absent too: protect_creator
// (0001) raises if it changes.
export async function updateLesson(id: string, input: LessonInput): Promise<{ error: string | null }> {
  try {
    const checked = validateLessonInput(input)
    if (checked.error !== null) return { error: checked.error }
    const { supabase } = await userClient()
    const { data, error } = await supabase
      .from('lessons')
      .update({ ...checked.fields, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED }
    revalidateLessonPaths(id)
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to update this lesson.' }
  }
}

// Status-only. .select('id') is the guard described above: without it a leader who can
// read this lesson but not write it would get error === null and a success message.
async function setLessonStatus(id: string, status: 'draft' | 'published'): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase
      .from('lessons')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED }
    revalidateLessonPaths(id)
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to update this lesson.' }
  }
}

export async function publishLesson(id: string): Promise<{ error: string | null }> {
  return setLessonStatus(id, 'published')
}

export async function unpublishLesson(id: string): Promise<{ error: string | null }> {
  return setLessonStatus(id, 'draft')
}

// Hard delete, drafts only. Two guards the database cannot supply, which is why they are here:
//
//   * lessons_leader_delete (0006) has no status clause, so Postgres would delete a published
//     lesson mid-read for every member of its class without complaint. Unpublishing first is the
//     whole protection against a misclick here.
//   * insights.lesson_id is ON DELETE CASCADE (0001), so the delete would take members' writing
//     with it — silently, as a success. Hence the refusal rather than a cascade.
//
// The read is also what decides the messages, so it runs first: a row RLS hides reads as
// undefined, which is indistinguishable from "no such lesson" and reported the same way, exactly
// as updateLesson treats a zero-row write.
export async function deleteLesson(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data: lesson, error: readError } = await supabase.from('lessons').select('id,status').eq('id', id).maybeSingle()
    if (readError) return { error: readError.message }
    if (!lesson) return { error: WRITE_DENIED }
    if ((lesson as { status: string }).status === 'published') return { error: 'Unpublish this lesson before deleting it.' }

    // Counted by lesson_id, NOT question_id. insights.question_id is nullable, so a thought
    // written without a question — and one orphaned when its question was deleted, which
    // saveLessonQuestions documents — belongs to no question and would be missed by a
    // per-question count. Only this lesson-level count sees every thought that would be lost.
    const { count, error: countError } = await supabase.from('insights').select('id', { count: 'exact', head: true }).eq('lesson_id', id)
    if (countError) return { error: countError.message }
    if ((count ?? 0) > 0) return { error: LESSON_HAS_INSIGHTS }

    const { data, error } = await supabase.from('lessons').delete().eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED }
    // Includes `/author/lessons/{id}` and `/classes/{id}`, which now 404. Revalidating a path
    // that no longer resolves is harmless, and keeping the shared helper means a delete can
    // never drift from what the other lesson writes refresh.
    revalidateLessonPaths(id)
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to delete this lesson.' }
  }
}

// Existing ids are kept, new questions get `${lessonId}-q-${suffix}`, sort_order follows
// array order, and questions absent from the array are deleted.
//
// Upsert first, delete second, returning the first error: a failed upsert must not be
// followed by deletes, or a partial write silently loses questions.
//
// Deleting a question cannot delete an insight — insights.question_id is ON DELETE SET
// NULL (0001), so the insight row survives, still attached to the lesson via lesson_id,
// with question_id nulled. It is orphaned, never destroyed. lesson_id is CASCADE, but
// that only fires on a lesson delete, which this function never performs.
export async function saveLessonQuestions(lessonId: string, questions: { id?: string; text: string }[]): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data: existing, error: readError } = await supabase.from('questions').select('id').eq('lesson_id', lessonId)
    if (readError) return { error: readError.message }
    // This read is id bookkeeping only, NOT a permission check: questions_member_read
    // (0006) admits any member to a published lesson's questions, so it succeeds for a
    // caller who can read but cannot write. Write rights are proven by the row counts below.
    const existingIds = new Set(((existing ?? []) as { id: string }[]).map(row => row.id))

    const rows: { id: string; lesson_id: string; text: string; sort_order: number; updated_at: string }[] = []
    const kept = new Set<string>()
    const now = new Date().toISOString()
    for (const question of questions) {
      const text = normalizeHumanText(question.text)
      // questions.text is NOT NULL with no default, and a blank row is not a question.
      if (!text) continue
      // An id we did not just read is treated as new, so an unknown or foreign id becomes
      // a fresh row rather than a cross-lesson move of someone else's question.
      const id = question.id && existingIds.has(question.id) ? question.id : `${lessonId}-q-${randomSuffix()}`
      kept.add(id)
      rows.push({ id, lesson_id: lessonId, text, sort_order: rows.length, updated_at: now })
    }

    if (rows.length) {
      const { data, error } = await supabase.from('questions').upsert(rows).select('id')
      if (error) return { error: error.message }
      if ((data ?? []).length !== rows.length) return { error: WRITE_DENIED_QUESTIONS }
    }

    const removed = [...existingIds].filter(id => !kept.has(id))
    // in() with an empty list is not a valid filter, so an empty removal is skipped.
    if (removed.length) {
      const { data, error } = await supabase.from('questions').delete().eq('lesson_id', lessonId).in('id', removed).select('id')
      if (error) return { error: error.message }
      if ((data ?? []).length !== removed.length) return { error: WRITE_DENIED_QUESTIONS }
    }

    revalidateLessonPaths(lessonId)
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to save these questions.' }
  }
}

const SERMON_HUMAN_TEXT_FIELDS = ['detail_date', 'title', 'speaker', 'text', 'tag', 'margin_note', 'closing'] as const

function normalizeSermonInput(input: Record<string, unknown>): Record<string, unknown> {
  const normalized = { ...input }
  for (const field of SERMON_HUMAN_TEXT_FIELDS) {
    if (typeof normalized[field] === 'string') normalized[field] = normalizeHumanText(normalized[field])
  }
  if (Array.isArray(normalized.paragraphs)) {
    normalized.paragraphs = normalizeHumanTextArray(normalized.paragraphs.filter((value): value is string => typeof value === 'string'))
  }
  return normalized
}

export async function createSermon(input: Record<string, unknown>): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('sermons').insert({ ...normalizeSermonInput(input), created_by: user.id })
    if (error) return { error: error.message }
    revalidatePath('/sermons')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to create this sermon.' }
  }
}

export async function publishSermon(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('sermons').update({ status: 'published', updated_at: new Date().toISOString() }).eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_SERMON }
    revalidatePath('/sermons')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to publish this sermon.' }
  }
}

export async function publishPrayerPoint(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.from('prayer_points').update({ status: 'published', updated_at: new Date().toISOString() }).eq('id', id).select('id')
    if (error) return { error: error.message }
    if (!data?.length) return { error: WRITE_DENIED_PRAYER_POINT }
    revalidatePath('/sermons')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to publish this prayer point.' }
  }
}

export async function createDiscussionTopic(prompt: string, lessonId?: string, sermonId?: string): Promise<{ error: string | null }> {
  try {
    const { supabase, user } = await userClient()
    const { error } = await supabase.from('discussion_topics').insert({ prompt: requireText(prompt), lesson_id: lessonId ?? null, sermon_id: sermonId ?? null, created_by: user.id })
    if (error) return { error: error.message }
    revalidatePath('/discuss')
    revalidatePath('/home')
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to create this topic.' }
  }
}

export async function assignUserRole(userId: string, role: 'member' | 'class_leader' | 'admin', classId?: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { error } = await supabase.rpc('assign_user_role', { target_user_id: userId, new_role: role, new_class_id: classId ?? null })
    if (error) return { error: error.message }
    revalidatePath('/admin/members')
    revalidatePath('/admin/classes')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to save this role.' }
  }
}

export async function createOrgInviteCode(): Promise<{ error: string | null; code: string | null }> {
  try {
    const { supabase } = await userClient()
    const { data, error } = await supabase.rpc('create_org_invite_code')
    if (error) return { error: error.message, code: null }
    revalidatePath('/admin/invite')
    return { error: null, code: typeof data === 'string' ? data : null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to generate an invite code.', code: null }
  }
}

// classes.description is nullable with no default, and the member-facing /classes view
// omits the paragraph on null/empty — so collapse whitespace-only input to SQL NULL
// rather than storing an empty string that reads the same but is a different value.
function normalizeDescription(description?: string) {
  return normalizeOptionalHumanText(description)
}

// Classes are created by an admin; classes_admin_write (0006) enforces that, and
// classes.organization_id defaults to current_organization_id(). There is no admin UI
// for these yet — they are validated from a signed-in session, so failures are returned
// rather than thrown (Next.js redacts thrown Server Action messages in production).
export async function createClass(name: string, description?: string): Promise<{ error: string | null; id: string | null }> {
  const trimmed = normalizeHumanText(name)
  if (!trimmed) return { error: 'A class name is required.', id: null }
  try {
    const { supabase } = await userClient()
    const baseSlug = slugify(trimmed, CLASS_SLUG_FALLBACK)
    let candidate = baseSlug.slice(0, 60)
    // Ports handle_new_user()'s org-slug retry loop exactly: on collision, retry with a
    // random suffix (53 + '-' + 6 = the same 60-char ceiling), capped at 5 attempts.
    // Postgres' `on conflict do nothing returning id` has no app-side analogue, so a
    // 23505 unique violation is the retry signal.
    for (let attempts = 0; attempts <= 5; attempts++) {
      const { data, error } = await supabase.from('classes').insert({ id: candidate, name: trimmed, description: normalizeDescription(description) }).select('id').maybeSingle()
      if (!error) {
        revalidatePath('/admin/members')
        revalidatePath('/admin/classes')
        revalidateClassPaths()
        return { error: null, id: (data as { id: string } | null)?.id ?? candidate }
      }
      if (error.code !== '23505') return { error: error.message, id: null }
      candidate = `${baseSlug.slice(0, 53)}-${randomSuffix()}`
    }
    return { error: 'Could not create class.', id: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to create a class.', id: null }
  }
}

export async function updateClass(id: string, name: string, description?: string): Promise<{ error: string | null }> {
  const trimmed = normalizeHumanText(name)
  if (!trimmed) return { error: 'A class name is required.' }
  try {
    const { supabase } = await userClient()
    const { error } = await supabase.from('classes').update({ name: trimmed, description: normalizeDescription(description), updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/admin/members')
    revalidatePath('/admin/classes')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to update this class.' }
  }
}

// Soft delete: classes.active drives classes_member_read, so deactivating hides the
// class from members while leaving its lessons and memberships intact.
export async function deactivateClass(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { error } = await supabase.from('classes').update({ active: false, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/admin/members')
    revalidatePath('/admin/classes')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to deactivate this class.' }
  }
}

// Undoes deactivateClass. The class was never deleted, so reactivating restores it with its
// lessons and memberships untouched.
export async function activateClass(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { error } = await supabase.from('classes').update({ active: true, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/admin/members')
    revalidatePath('/admin/classes')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to activate this class.' }
  }
}

// Hard delete, and the counterpart to deactivateClass above — the message it returns for a class
// that still holds lessons deliberately points at the soft delete instead.
//
// Two guards, and only one of them is backed by the database:
//
//   * lessons.class_id is ON DELETE RESTRICT (0001), so a class with lessons genuinely cannot be
//     deleted; PostgREST reports 23503. The pre-check exists to say so in words before trying, and
//     the 23503 mapping is the real backstop for a caller whose read under-counts (a plain member
//     sees only published lessons through lessons_member_read).
//   * profiles.assigned_class_id is ON DELETE SET NULL (0001, re-created in 0005), so a class with
//     an assigned leader deletes perfectly happily and leaves that leader holding the class_leader
//     role with no class — a state assign_user_role's own guard refuses to create. Nothing in the
//     schema stops this, so this check is the only thing that does.
//
// get_class_leaders() reads exactly profiles.assigned_class_id for role = 'class_leader' in the
// caller's org, so it tests the precise column the FK would have nulled rather than a proxy for it.
export async function deleteClass(id: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    // Lessons are checked first so the message names the blocker the database itself enforces.
    const { count, error: countError } = await supabase.from('lessons').select('id', { count: 'exact', head: true }).eq('class_id', id)
    if (countError) return { error: countError.message }
    if ((count ?? 0) > 0) return { error: CLASS_HAS_LESSONS }

    const { data: leaders, error: leaderError } = await supabase.rpc('get_class_leaders')
    if (leaderError) return { error: leaderError.message }
    if (((leaders ?? []) as ClassLeader[]).some(leader => leader.class_id === id)) return { error: 'Reassign its leader first.' }

    const { data, error } = await supabase.from('classes').delete().eq('id', id).select('id')
    if (error) {
      // The restrict FK firing: the pre-check above could not see every lesson.
      if (error.code === '23503') return { error: CLASS_HAS_LESSONS }
      return { error: error.message }
    }
    if (!data?.length) return { error: WRITE_DENIED_CLASS }
    revalidatePath('/admin/members')
    revalidatePath('/admin/classes')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to delete this class.' }
  }
}

// Class membership. Both RPCs are SECURITY DEFINER and guard on admin-or-that-class's-leader;
// class_memberships itself is revoked from every role, so these are the only write path.
export async function assignClassMember(userId: string, classId: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { error } = await supabase.rpc('assign_class_membership', { target_user_id: userId, target_class_id: classId })
    if (error) return { error: error.message }
    revalidatePath('/admin/classes')
    revalidatePath('/classes/manage')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to add this member.' }
  }
}

export async function removeClassMember(userId: string, classId: string): Promise<{ error: string | null }> {
  try {
    const { supabase } = await userClient()
    const { error } = await supabase.rpc('remove_class_membership', { target_user_id: userId, target_class_id: classId })
    if (error) return { error: error.message }
    revalidatePath('/admin/classes')
    revalidatePath('/classes/manage')
    revalidateClassPaths()
    return { error: null }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : 'Unable to remove this member.' }
  }
}
