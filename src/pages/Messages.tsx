import { PageHeader } from '../components/layout/PageHeader'
import { Chat } from '../components/shared/Chat'
import { useDemo } from '../store'

/** The inbox for all three roles: the admin sees every thread (posting adds them to it), a client or vendor only their own. */
export default function Messages({ portalUser }: { portalUser?: string }) {
  const { db } = useDemo()
  const threads = portalUser ? db.threads.filter((t) => t.members.includes(portalUser)) : db.threads
  return (
    <>
      <PageHeader title="Messages" />
      <Chat me={portalUser ?? db.company.currentStaffId} threads={threads} />
    </>
  )
}
