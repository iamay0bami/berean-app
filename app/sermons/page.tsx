import AppShell from '@/components/app-shell'
import SermonsView from '@/components/sermons-view'
import { getCurrentRole, getPrayerPoints, getSermons } from '@/lib/mock-data'

export default async function SermonsPage() {
  const [sermons, prayers, role] = await Promise.all([getSermons(), getPrayerPoints(), getCurrentRole()])
  return <AppShell><SermonsView sermons={sermons} prayers={prayers} role={role} /></AppShell>
}
