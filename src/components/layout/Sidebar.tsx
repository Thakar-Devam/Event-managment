import { ArrowRight, Headset, Sparkles, Wallet, X } from 'lucide-react'
import { NavLink } from 'react-router'
import type { Role } from '../../data'
import { cn } from '../../lib/cn'
import { inr } from '../../lib/format'
import { ButtonLink } from '../ui/Button'
import { Logo } from './Logo'
import { navByRole } from './nav'

const home: Record<Role, string> = { staff: '/', client: '/client', vendor: '/vendor' }

/** `onClose` is set when the sidebar is shown as the mobile drawer. */
export function Sidebar({ role, onClose }: { role: Role; onClose?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between">
        <Logo to={home[role]} className="px-3 pb-5 pt-2" />
        {onClose && (
          <button type="button" aria-label="Close menu" onClick={onClose} className="grid size-9 place-items-center rounded-full text-muted hover:bg-canvas">
            <X className="size-5" />
          </button>
        )}
      </div>
      {/* the card scrolls with the menu so every module stays reachable on short screens */}
      <div className="scroll-thin -mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto px-2">
        <nav aria-label="Main" className="space-y-4 pb-4">
          {navByRole[role].map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-2xl px-3 py-[9px] text-sm font-medium transition',
                          isActive ? 'bg-brand-600 text-white shadow-brand' : 'text-ink/75 hover:bg-white hover:text-ink',
                        )
                      }
                    >
                      <item.icon className="size-[18px] shrink-0" strokeWidth={1.8} />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <SidebarCard role={role} />
      </div>
    </div>
  )
}

/** The dark card at the bottom of the sidebar (the "Upgrade Pro" slot in the reference). */
function SidebarCard({ role }: { role: Role }) {
  const content = {
    staff: { icon: Sparkles, title: 'Client & Vendor Portals', text: 'See Event Manager the way your clients and vendors do.', cta: 'Open Client Portal', to: '/client' },
    client: { icon: Headset, title: 'Your planner: Neha', text: 'Questions about your wedding? Neha replies within the hour.', cta: 'Message Neha', to: '/client/messages' },
    vendor: { icon: Wallet, title: `Next payout ${inr(354000)}`, text: 'Scheduled for this Friday, straight to your bank account.', cta: 'View payouts', to: '/vendor/payments' },
  }[role]
  return (
    <div className="relative mt-auto shrink-0 overflow-hidden rounded-3xl bg-ink p-4 text-white">
      <span aria-hidden className="absolute -right-8 -top-10 size-32 rounded-full border-[18px] border-white/5" />
      <span className="grid size-9 place-items-center rounded-xl bg-white text-brand-600">
        <content.icon className="size-[18px]" />
      </span>
      <p className="mt-3 font-bold">{content.title}</p>
      <p className="mt-1 text-xs leading-relaxed text-white/60">{content.text}</p>
      <ButtonLink to={content.to} size="sm" className="mt-4 w-full">
        {content.cta}
      </ButtonLink>
      {role === 'staff' && (
        <NavLink to="/vendor" className="mt-2 flex items-center justify-center gap-1 text-xs font-medium text-white/60 hover:text-white">
          Vendor Portal <ArrowRight className="size-3" />
        </NavLink>
      )}
    </div>
  )
}
