import { PORTAL } from '../../components/layout/nav'
import { useDemo } from '../../store'

/** The logged-in client's event, planner, chats and the quote they can see (drafts stay internal). */
export function useClientPortal() {
  const { db } = useDemo()
  const ev = db.events.find((e) => e.id === PORTAL.eventId)!
  const client = db.clients.find((c) => c.id === PORTAL.clientId)!
  const planner = db.staff.find((s) => s.id === ev.ownerId)!
  const quote = db.quotes.filter((q) => q.eventId === ev.id && (q.status === 'Sent' || q.status === 'Approved')).toSorted((a, b) => b.version - a.version)[0]
  const groupThread = db.threads.find((t) => t.eventId === ev.id && t.members.includes(client.id))?.id
  const plannerThread = db.threads.find((t) => !t.title && t.members.includes(client.id) && t.members.includes(planner.id))?.id
  return { db, ev, client, planner, quote, groupThread, plannerThread }
}
