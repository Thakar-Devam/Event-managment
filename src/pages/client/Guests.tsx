import { BedDouble, BellRing, CheckCheck, FileText, Film, ImageIcon, Megaphone, MessageCircle, Paperclip, Plus, Send, Sparkles, Trash2, UserCheck, UsersRound, Utensils, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { addGuest, messageGuests, notify, removeGuest, sendMessage, updateGuest } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, inputClass, inputSmClass, SearchInput, textareaClass } from '../../components/ui/form'
import { EmptyState, MiniStat, ProgressBar, SelectPill, Tabs } from '../../components/ui/misc'
import { Modal } from '../../components/ui/Modal'
import { GUEST_GROUPS, MEALS, RSVPS, type Guest } from '../../data'
import { cn } from '../../lib/cn'
import { dayKey, fileSize, fmtDate, fmtDay, fmtTime, plural, relTime } from '../../lib/format'
import { checkMedia, WA_ACCEPT, WA_BODY_MAX, type MediaKind } from '../../lib/whatsapp'
import { useDemo } from '../../store'
import { useClientPortal } from './useClientPortal'

type Side = 'All' | Guest['side']
const ALL_REPLIES = 'All replies'
const pax = (gs: Guest[]) => gs.reduce((s, g) => s + g.pax, 0)
const TEMPLATES = ['Invitation', 'RSVP reminder', 'Travel & stay', 'Custom'] as const
type Template = (typeof TEMPLATES)[number]
/** who a message goes to: one guest, the ticked rows, or a broadcast segment */
type Audience = { label: string; to: Guest[] }

export default function ClientGuests() {
  const { update } = useDemo()
  const { db, ev, client, planner, groupThread } = useClientPortal()
  const [side, setSide] = useState<Side>('All')
  const [reply, setReply] = useState<string>(ALL_REPLIES)
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [compose, setCompose] = useState<{ audiences: Audience[]; template: Template } | null>(null)

  const all = db.guests.filter((g) => g.eventId === ev.id)
  const attending = all.filter((g) => g.rsvp === 'Attending')
  const awaiting = all.filter((g) => g.rsvp === 'Awaiting')
  const staying = attending.filter((g) => g.stay)
  const term = q.trim().toLowerCase()
  const shown = all.filter((g) => (side === 'All' || g.side === side) && (reply === ALL_REPLIES || g.rsvp === reply) && (!term || g.name.toLowerCase().includes(term)))
  const picked = all.filter((g) => sel.has(g.id))
  const allShown = shown.length > 0 && shown.every((g) => sel.has(g.id))
  const toggle = (ids: string[], on: boolean) => setSel((s) => new Set(on ? [...s, ...ids] : [...s].filter((id) => !ids.includes(id))))
  const set = (id: string, patch: Partial<Omit<Guest, 'id' | 'eventId'>>) => update((d) => updateGuest(d, id, patch))
  const first = planner.name.split(' ')[0]

  const share = () => {
    const summary = `${pax(attending)} attending, ${plural(awaiting.length, 'invitation')} awaiting a reply, ${pax(staying)} staying at the venue.`
    update((d) => {
      if (groupThread) sendMessage(d, groupThread, client.id, `Guest list update: ${summary}`)
      notify(d, { role: 'staff', kind: 'task', title: `${client.name} updated the guest list: ${summary}`, link: '/messages' })
    })
    toast.success(`Shared with ${first}`, { description: summary })
  }
  const sendWhatsApp = (to: Guest[], attachment?: string) => {
    update((d) => messageGuests(d, to.map((g) => g.id)))
    toast.success(`WhatsApp sent to ${to.length === 1 ? to[0].name : plural(to.length, 'invitation')}`, { description: `${attachment ? `With ${attachment}. ` : ''}Each guest gets it with their own name (demo).` })
    toggle(to.map((g) => g.id), false)
    setCompose(null)
  }
  const broadcast = () =>
    setCompose({
      template: 'Invitation',
      audiences: [
        { label: 'Everyone', to: all },
        { label: 'Bride’s side', to: all.filter((g) => g.side === 'Bride') },
        { label: 'Groom’s side', to: all.filter((g) => g.side === 'Groom') },
        { label: 'Awaiting a reply', to: awaiting },
        { label: 'Attending', to: attending },
        { label: 'Staying at the venue', to: staying },
        ...GUEST_GROUPS.map((gr) => ({ label: gr, to: all.filter((g) => g.group === gr) })),
      ].filter((a) => a.to.length),
    })
  const remove = (g: Guest) => {
    update((d) => removeGuest(d, g.id))
    toast(`${g.name} removed`, { action: { label: 'Undo', onClick: () => update((d) => addGuest(d, g)) } })
  }

  return (
    <>
      <PageHeader
        title="Guest list"
        actions={
          <>
            <Button variant="secondary" disabled={!all.length} onClick={broadcast}>
              <Megaphone className="size-4" /> Broadcast
            </Button>
            <Button onClick={() => setAdding(true)}>
              <Plus className="size-4" /> Add guest
            </Button>
          </>
        }
      />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={UsersRound} label={`People on the list (of about ${ev.guests})`} value={pax(all)} />
        <MiniStat icon={UserCheck} label="Attending" value={pax(attending)} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={BellRing} label="Invitations awaiting a reply" value={awaiting.length} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={BedDouble} label="Staying at the venue" value={pax(staying)} tone="bg-sky-100 text-sky-700" />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Meals for attending guests" subtitle="The caterer plans plates from these numbers">
          <ul className="space-y-3">
            {MEALS.map((m) => {
              const n = pax(attending.filter((g) => g.meal === m))
              return (
                <li key={m}>
                  <p className="mb-1.5 flex justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <Utensils className="size-4 text-muted" /> {m}
                    </span>
                    <span className="font-semibold tabular-nums">{n}</span>
                  </p>
                  <ProgressBar value={pax(attending) ? (n / pax(attending)) * 100 : 0} />
                </li>
              )
            })}
          </ul>
        </Card>
        <Card title={`${first} sees this list`} subtitle="Your planning team uses it for rooms, transport and plates">
          <p className="text-sm text-muted">Share an update when you’ve made changes, and nudge anyone who hasn’t replied.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={share}>
              <Send className="size-4" /> Share update with {first}
            </Button>
            <Button variant="secondary" disabled={!awaiting.length} onClick={() => setCompose({ audiences: [{ label: 'Awaiting a reply', to: awaiting }], template: 'RSVP reminder' })}>
              <BellRing className="size-4" /> Remind {awaiting.length} awaiting
            </Button>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Tabs<Side> tabs={(['All', 'Bride', 'Groom'] as const).map((s) => ({ id: s, label: s === 'All' ? 'Everyone' : `${s}’s side`, count: s === 'All' ? all.length : all.filter((g) => g.side === s).length }))} value={side} onChange={setSide} />
          <SelectPill label="Reply" value={reply} options={[ALL_REPLIES, ...RSVPS]} onChange={setReply} />
          <SearchInput value={q} onChange={setQ} placeholder="Search guests…" className="w-full sm:ml-auto sm:w-64" />
        </div>
        {picked.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-brand-50 px-4 py-2.5 text-sm">
            <span className="mr-auto font-semibold">
              {plural(picked.length, 'invitation')} selected · {plural(pax(picked), 'person', 'people')}
            </span>
            <Button size="sm" variant="ghost" onClick={() => setSel(new Set())}>
              Clear
            </Button>
            <Button size="sm" onClick={() => setCompose({ audiences: [{ label: 'Selected', to: picked }], template: 'Invitation' })}>
              <MessageCircle className="size-4" /> WhatsApp {picked.length}
            </Button>
          </div>
        )}
        {shown.length === 0 ? (
          <EmptyState icon={UsersRound} title="No guests here">
            Try another filter, or add a guest.
          </EmptyState>
        ) : (
          <div className="scroll-thin relative -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="w-8 py-2">
                    <input type="checkbox" aria-label="Select every guest shown" checked={allShown} onChange={(e) => toggle(shown.map((g) => g.id), e.target.checked)} className="size-4 accent-brand-600" />
                  </th>
                  <th className="py-2 font-semibold">Guest</th>
                  <th className="py-2 font-semibold">Side</th>
                  <th className="py-2 font-semibold">People</th>
                  <th className="py-2 font-semibold">Reply</th>
                  <th className="py-2 font-semibold">Meal</th>
                  <th className="py-2 font-semibold">Room</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((g) => (
                  <tr key={g.id}>
                    <td className="py-2.5">
                      <input type="checkbox" aria-label={`Select ${g.name}`} checked={sel.has(g.id)} onChange={(e) => toggle([g.id], e.target.checked)} className="size-4 accent-brand-600" />
                    </td>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold">{g.name}</p>
                      <p className="text-xs text-muted">
                        {g.group} · {g.phone}
                      </p>
                      {g.messaged && (
                        <p className="flex items-center gap-1 text-xs text-emerald-700">
                          <CheckCheck className="size-3.5" /> WhatsApp sent {relTime(g.messaged)}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">{g.side}</td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        aria-label={`People on ${g.name}'s invitation`}
                        value={g.pax}
                        onChange={(e) => set(g.id, { pax: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })}
                        className={cn(inputSmClass, 'w-16')}
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <select aria-label={`${g.name}: reply`} value={g.rsvp} onChange={(e) => set(g.id, { rsvp: e.target.value as Guest['rsvp'] })} className={cn(inputSmClass, 'w-32', g.rsvp === 'Attending' ? 'text-emerald-700' : g.rsvp === 'Declined' ? 'text-rose-700' : 'text-amber-800')}>
                        {RSVPS.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-3">
                      <select aria-label={`${g.name}: meal`} value={g.meal} onChange={(e) => set(g.id, { meal: e.target.value as Guest['meal'] })} className={cn(inputSmClass, 'w-28')}>
                        {MEALS.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-3">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={g.stay} onChange={(e) => set(g.id, { stay: e.target.checked })} className="size-4 accent-brand-600" />
                        <span className="sr-only">{g.name} needs a room</span>
                        <span className="text-xs text-muted">{g.stay ? 'Needs a room' : 'No'}</span>
                      </label>
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-right">
                      <Button size="icon" variant="ghost" aria-label={`WhatsApp ${g.name}`} onClick={() => setCompose({ audiences: [{ label: g.name, to: [g] }], template: 'Invitation' })}>
                        <MessageCircle className="size-4" />
                      </Button>
                      <Button size="icon" variant="ghost" aria-label={`Remove ${g.name}`} onClick={() => remove(g)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <AddGuestModal open={adding} onClose={() => setAdding(false)} eventId={ev.id} />
      {compose && <WhatsAppModal {...compose} onClose={() => setCompose(null)} onSend={sendWhatsApp} />}
    </>
  )
}

function AddGuestModal({ open, onClose, eventId }: { open: boolean; onClose: () => void; eventId: string }) {
  const { update } = useDemo()
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name')).trim()
    update((d) =>
      addGuest(d, {
        eventId,
        name,
        phone: String(f.get('phone')).trim(),
        side: f.get('side') as Guest['side'],
        group: f.get('group') as Guest['group'],
        pax: Number(f.get('pax')),
        meal: f.get('meal') as Guest['meal'],
        stay: f.get('stay') === 'on',
        rsvp: 'Awaiting',
      }),
    )
    toast.success(`${name} added`, { description: 'Marked as awaiting a reply.' })
    onClose()
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a guest"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-guest">
            <Plus className="size-4" /> Add guest
          </Button>
        </>
      }
    >
      <form id="add-guest" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name or family" className="sm:col-span-2">
          <input name="name" required minLength={2} placeholder="e.g. Suresh & Anita Pillai" className={inputClass} />
        </Field>
        <Field label="Phone (WhatsApp)">
          <input name="phone" type="tel" required pattern="[+0-9 ]{10,16}" placeholder="+91 98xxx xxxxx" className={inputClass} />
        </Field>
        <Field label="People on the invitation">
          <input name="pax" type="number" required min={1} max={20} defaultValue={2} className={inputClass} />
        </Field>
        <Field label="Side">
          <select name="side" className={inputClass}>
            <option>Bride</option>
            <option>Groom</option>
          </select>
        </Field>
        <Field label="Group">
          <select name="group" className={inputClass}>
            {GUEST_GROUPS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
        <Field label="Meal">
          <select name="meal" className={inputClass}>
            {MEALS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium">
          <input name="stay" type="checkbox" defaultChecked className="size-4 accent-brand-600" /> Needs a room at the venue
        </label>
      </form>
    </Modal>
  )
}

type Attachment = { kind: 'card' } | { kind: MediaKind; name: string; size: number; url: string }
const ATTACHMENT_ICONS = { card: Sparkles, image: ImageIcon, video: Film, document: FileText }

/**
 * One WhatsApp message to one guest, the ticked rows or a broadcast segment, with an optional attachment.
 * {name} is filled in per guest. The rules (one attachment, size limits, 1,024 characters) are WhatsApp Business Platform's.
 */
function WhatsAppModal({ audiences, template: initial, onClose, onSend }: { audiences: Audience[]; template: Template; onClose: () => void; onSend: (to: Guest[], attachment?: string) => void }) {
  const { db, ev, client } = useClientPortal()
  const sign = [client.name, client.partner].flatMap((n) => (n ? [n.split(' ')[0]] : [])).join(' & ')
  const dates = dayKey(ev.start) === dayKey(ev.end) ? fmtDate(ev.start) : `${fmtDay(ev.start)} – ${fmtDate(ev.end)}`
  const texts: Record<Template, string> = {
    Invitation: `Namaste {name}!\n\nYou're invited to ${ev.name} at ${ev.venue}.\n\n${ev.subEvents.map((s) => `• ${s.name}: ${fmtDate(s.date)}, ${fmtTime(s.date)}`).join('\n')}\n\nPlease reply to let us know if you can make it.\n\n– ${sign}`,
    'RSVP reminder': `Hi {name}, a gentle reminder to let us know if you can join us for ${ev.name} on ${fmtDate(ev.start)}. Just reply to this message.\n\n– ${sign}`,
    'Travel & stay': `Hi {name}, the celebrations are at ${ev.venue}. If you're staying with us, your room is booked, and our team will share pickup details closer to ${fmtDate(ev.start)}.\n\n– ${sign}`,
    Custom: '',
  }
  const [template, setTemplate] = useState(initial)
  const [text, setText] = useState(texts[initial])
  const [pick, setPick] = useState(0)
  const [att, setAtt] = useState<Attachment | null>(null)
  const [fileError, setFileError] = useState('')
  // the file is previewed from memory only: free it when it is replaced or the composer closes
  useEffect(() => () => void (att && att.kind !== 'card' && URL.revokeObjectURL(att.url)), [att])

  const to = audiences[pick].to
  const one = to.length === 1
  const isBroadcast = audiences.length > 1
  const AttIcon = att && ATTACHMENT_ICONS[att.kind]
  const pickFile = (f?: File) => {
    if (!f) return
    const r = checkMedia(f.name, f.size)
    setFileError('error' in r ? r.error : '')
    // shortcut: the file stays in the browser (name and preview only), a real build uploads it to WhatsApp's media API
    if ('kind' in r) setAtt({ kind: r.kind, name: f.name, size: f.size, url: URL.createObjectURL(f) })
  }
  const edited = text !== texts[template]
  return (
    <Modal
      open
      onClose={onClose}
      title={isBroadcast ? 'WhatsApp broadcast' : one ? `WhatsApp ${to[0].name}` : `WhatsApp ${plural(to.length, 'invitation')}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!text.trim()} onClick={() => onSend(to, att ? (att.kind === 'card' ? 'the event card' : att.name) : undefined)}>
            <Send className="size-4" /> Send{one ? '' : ` to ${to.length}`}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4">
        {isBroadcast ? (
          <Field label="Send to">
            <select value={pick} onChange={(e) => setPick(Number(e.target.value))} className={inputClass}>
              {audiences.map((a, i) => (
                <option key={a.label} value={i}>{`${a.label} · ${plural(a.to.length, 'invitation')}, ${plural(pax(a.to), 'person', 'people')}`}</option>
              ))}
            </select>
          </Field>
        ) : (
          <p className="text-sm text-muted">
            To {one ? `${to[0].name} · ${to[0].phone}` : `${to.slice(0, 3).map((g) => g.name).join(', ')}${to.length > 3 ? ` and ${to.length - 3} more` : ''}`}
          </p>
        )}
        <Field label="Template">
          <select
            value={template}
            onChange={(e) => {
              const t = e.target.value as Template
              setTemplate(t)
              setText(texts[t])
            }}
            className={inputClass}
          >
            {TEMPLATES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field
          label="Message"
          hint={`{name} becomes each guest’s name. ${text.length}/${WA_BODY_MAX} characters.${edited ? ' WhatsApp reviews new wording before it can go out, which can take up to 24 hours (demo: sends now).' : ''}`}
        >
          <textarea value={text} maxLength={WA_BODY_MAX} onChange={(e) => setText(e.target.value)} rows={6} className={textareaClass} />
        </Field>
        <div>
          <p className="mb-1.5 text-xs font-semibold text-ink/70">Attachment</p>
          {att && AttIcon ? (
            <div className="flex items-center gap-3 rounded-xl bg-canvas py-1 pl-3.5 pr-1 text-sm">
              <AttIcon className="size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate font-medium">{att.kind === 'card' ? 'Event card with each guest’s name (Demo)' : att.name}</span>
              {att.kind !== 'card' && <span className="shrink-0 text-xs text-muted">{fileSize(att.size)}</span>}
              <Button size="icon" variant="ghost" aria-label="Remove the attachment" onClick={() => setAtt(null)}>
                <X className="size-4" />
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => setAtt({ kind: 'card' })}>
                <Sparkles className="size-4" /> Event card
              </Button>
              <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-semibold ring-1 ring-line transition focus-within:ring-2 focus-within:ring-brand-500 hover:bg-panel">
                <Paperclip className="size-4" /> Video, photo or file
                <input
                  type="file"
                  accept={WA_ACCEPT}
                  className="sr-only"
                  onChange={(e) => {
                    pickFile(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </label>
            </div>
          )}
          {fileError ? (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
              {fileError}
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted">One per message: an MP4 video up to 16 MB, a JPG or PNG image up to 5 MB, or a PDF or Office document up to 100 MB.</p>
          )}
        </div>
        <div className="rounded-2xl bg-canvas p-4">
          <p className="mb-2 text-xs font-semibold text-muted">Preview for {to[0].name}</p>
          <div className="ml-auto max-w-[85%] overflow-hidden rounded-2xl rounded-tr-sm bg-emerald-100 text-sm">
            {att && (
              <div className="p-1">
                {att.kind === 'card' ? (
                  <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-xl text-center text-white">
                    <img src={ev.cover} alt="" className="absolute inset-0 size-full object-cover" />
                    <div className="absolute inset-0 bg-linear-to-b from-ink/30 to-ink/80" />
                    <div className="relative px-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/80">Together with our families</p>
                      <p className="mt-2 text-2xl font-bold tracking-tight">{sign}</p>
                      <p className="mt-1 text-xs text-white/85">invite {to[0].name}</p>
                      <p className="mt-4 text-sm font-semibold">{dates}</p>
                      <p className="text-xs text-white/85">{ev.venue}</p>
                    </div>
                  </div>
                ) : att.kind === 'image' ? (
                  <img src={att.url} alt={att.name} className="max-h-72 w-full rounded-xl object-cover" />
                ) : att.kind === 'video' ? (
                  <video src={att.url} controls muted className="max-h-72 w-full rounded-xl bg-ink" />
                ) : (
                  <p className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5 font-medium">
                    <FileText className="size-5 shrink-0 text-rose-600" />
                    <span className="truncate">{att.name}</span>
                  </p>
                )}
              </div>
            )}
            <p className="whitespace-pre-line px-3.5 py-2.5">{text.replaceAll('{name}', to[0].name) || '…'}</p>
          </div>
          <p className="mt-2 text-right text-xs text-muted">From {db.company.name} on WhatsApp Business</p>
        </div>
      </div>
    </Modal>
  )
}
