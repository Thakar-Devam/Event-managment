import { Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import type { Role } from '../../data'
import { Modal } from '../ui/Modal'
import { Logo } from './Logo'
import { Sidebar } from './Sidebar'

/** Shell shared by staff, client and vendor views: sticky sidebar card on desktop, drawer on mobile. */
export default function AppLayout({ role }: { role: Role }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const section = pathname.split('/').slice(0, 3).join('/')

  // new page → start at the top (tab switches inside a page keep their scroll)
  useEffect(() => {
    window.scrollTo(0, 0) // block body: scrollTo returns a Promise in newer browsers, which an effect must not return
  }, [section])

  return (
    <div className="min-h-dvh lg:flex lg:gap-5 lg:p-5">
      <aside className="no-print hidden w-64 shrink-0 rounded-[2rem] bg-panel p-4 ring-1 ring-white lg:sticky lg:top-5 lg:block lg:h-[calc(100dvh-2.5rem)]">
        <Sidebar role={role} />
      </aside>

      <div className="no-print sticky top-0 z-30 flex items-center justify-between bg-canvas/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo to={role === 'staff' ? '/' : `/${role}`} />
        <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className="grid size-10 place-items-center rounded-full bg-white">
          <Menu className="size-5" />
        </button>
      </div>
      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} side="left">
        <div className="h-full">
          <Sidebar role={role} onClose={() => setMenuOpen(false)} />
        </div>
      </Modal>

      <main className="min-w-0 flex-1 px-4 pb-12 pt-2 lg:px-1 lg:pt-1">
        <Outlet />
      </main>
    </div>
  )
}
