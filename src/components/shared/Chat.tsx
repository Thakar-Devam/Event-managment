import { ArrowLeft, FileText, MessagesSquare, Mic, MicOff, Paperclip, Phone, PhoneOff, SendHorizontal, Users, Video, VideoOff, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { readThread, sendMessage, unreadCount } from '../../actions'
import type { DB, Thread } from '../../data'
import { cn } from '../../lib/cn'
import { dayKey, daysUntil, fmtDate, fmtDay, fmtTime } from '../../lib/format'
import { useDemo } from '../../store'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { inputClass, SearchInput } from '../ui/form'
import { EmptyState } from '../ui/misc'
import { Modal } from '../ui/Modal'

/** Name and a short label for a chat member: a staff, client or vendor id. */
function member(db: DB, id: string) {
  const s = db.staff.find((x) => x.id === id)
  if (s) return { name: s.name, label: s.role }
  const c = db.clients.find((x) => x.id === id)
  if (c) return { name: c.name, label: 'Client' }
  const v = db.vendors.find((x) => x.id === id)
  return v ? { name: v.name, label: v.category } : { name: 'Former member', label: '' }
}

const others = (t: Thread, me: string) => t.members.filter((m) => m !== me)
const titleOf = (db: DB, t: Thread, me: string) => t.title ?? others(t, me).map((m) => member(db, m).name).join(', ')
const isGroup = (t: Thread) => !!t.title

/** Today → time, yesterday → "Yesterday", older → date. */
function when(iso: string) {
  const days = daysUntil(iso)
  return days === 0 ? fmtTime(iso) : days === -1 ? 'Yesterday' : fmtDay(iso)
}

function ThreadAvatar({ db, thread, me }: { db: DB; thread: Thread; me: string }) {
  if (isGroup(thread))
    return (
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
        <Users className="size-5" />
      </span>
    )
  return <Avatar name={member(db, others(thread, me)[0] ?? me).name} />
}

/**
 * WhatsApp-style chat for any role: `me` is the viewer's staff, client or vendor id.
 * The open thread lives in the URL (`?thread=th1`), so other pages can link straight into a conversation.
 */
export function Chat({ me, threads }: { me: string; threads: Thread[] }) {
  const { db, update } = useDemo()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const activeId = params.get('thread')
  const active = threads.find((t) => t.id === activeId)

  useEffect(() => {
    if (activeId) update((d) => readThread(d, activeId, me))
  }, [activeId, me, update])

  const lastAt = (t: Thread) => t.messages.at(-1)?.at ?? ''
  const term = q.trim().toLowerCase()
  const list = threads
    .filter((t) => !term || titleOf(db, t, me).toLowerCase().includes(term) || t.messages.some((m) => m.text.toLowerCase().includes(term)))
    .toSorted((a, b) => lastAt(b).localeCompare(lastAt(a)))

  return (
    <div className="flex h-[calc(100dvh-10rem)] min-h-[32rem] overflow-hidden rounded-3xl bg-white">
      <aside className={cn('w-full min-w-0 flex-col lg:flex lg:w-80 lg:shrink-0 lg:border-r lg:border-line', active ? 'hidden' : 'flex')}>
        <div className="p-4 pb-2">
          <SearchInput value={q} onChange={setQ} placeholder="Search chats…" />
        </div>
        <ul className="scroll-thin flex-1 overflow-y-auto px-2 pb-2">
          {list.map((t) => {
            const last = t.messages.at(-1)
            const n = unreadCount(t, me)
            return (
              <li key={t.id}>
                <button
                  onClick={() => setParams({ thread: t.id })}
                  className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-canvas', t.id === activeId && 'bg-brand-50 hover:bg-brand-50')}
                >
                  <ThreadAvatar db={db} thread={t} me={me} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={cn('truncate text-sm', n ? 'font-bold' : 'font-semibold')}>{titleOf(db, t, me)}</span>
                      {last && <span className={cn('shrink-0 text-[11px]', n ? 'font-semibold text-brand-700' : 'text-muted')}>{when(last.at)}</span>}
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-muted">
                        {last && `${last.by === me ? 'You' : member(db, last.by).name.split(' ')[0]}: ${last.text || last.file}`}
                      </span>
                      {n > 0 && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">
                          {n}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
          {list.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">No chats match “{q}”</li>}
        </ul>
      </aside>

      <section className={cn('min-w-0 flex-1 flex-col', active ? 'flex' : 'hidden lg:flex')}>
        {active ? (
          <Conversation key={active.id} thread={active} me={me} onBack={() => setParams({})} />
        ) : (
          <div className="grid flex-1 place-items-center bg-panel">
            <EmptyState icon={MessagesSquare} title="Pick a chat">
              Event groups, clients, vendors and the team, all in one place.
            </EmptyState>
          </div>
        )}
      </section>
    </div>
  )
}

function Conversation({ thread: t, me, onBack }: { thread: Thread; me: string; onBack: () => void }) {
  const { db, update } = useDemo()
  const [text, setText] = useState('')
  const [file, setFile] = useState<string>()
  const [call, setCall] = useState<'voice' | 'video'>()
  const box = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const title = titleOf(db, t, me)
  const showNames = others(t, me).length > 1

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [t.messages.length])

  const send = (e: FormEvent) => {
    e.preventDefault()
    const body = text.trim()
    if (!body && !file) return
    update((d) => sendMessage(d, t.id, me, body, file))
    setText('')
    setFile(undefined)
  }

  return (
    <>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Back to chats" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-canvas lg:hidden">
          <ArrowLeft className="size-5" />
        </button>
        <ThreadAvatar db={db} thread={t} me={me} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold">{title}</h2>
          <p className="truncate text-xs text-muted">{isGroup(t) ? t.members.map((m) => (m === me ? 'You' : member(db, m).name)).join(', ') : others(t, me).map((m) => member(db, m).label).join(', ')}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label="Voice call" onClick={() => setCall('voice')}>
          <Phone className="size-5" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Video call" onClick={() => setCall('video')}>
          <Video className="size-5" />
        </Button>
      </header>

      <div ref={box} role="log" aria-label={`Messages with ${title}`} className="scroll-thin flex-1 space-y-2 overflow-y-auto bg-panel px-4 py-4">
        {t.messages.map((m, i) => {
          const mine = m.by === me
          const author = member(db, m.by)
          const newDay = i === 0 || dayKey(t.messages[i - 1].at) !== dayKey(m.at)
          const days = daysUntil(m.at)
          return (
            <div key={m.id}>
              {newDay && (
                <p className="my-3 text-center">
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-muted">{days === 0 ? 'Today' : days === -1 ? 'Yesterday' : fmtDate(m.at)}</span>
                </p>
              )}
              <div className={cn('flex items-end gap-2', mine ? 'justify-end' : 'justify-start')}>
                {!mine && showNames && <Avatar name={author.name} size="xs" className="mb-0.5" />}
                <div className={cn('max-w-[80%] rounded-2xl px-3.5 py-2 text-sm sm:max-w-[70%]', mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-white')}>
                  {!mine && showNames && <p className="text-xs font-semibold text-brand-700">{author.name}</p>}
                  {m.file && (
                    <p className={cn('my-1 flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold', mine ? 'bg-white/15' : 'bg-canvas')}>
                      <FileText className="size-4 shrink-0" />
                      <span className="truncate">{m.file}</span>
                    </p>
                  )}
                  {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                  <p className={cn('mt-0.5 text-right text-[10px]', mine ? 'text-white/70' : 'text-muted')}>{fmtTime(m.at)}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
        <input
          ref={picker}
          type="file"
          className="hidden"
          onChange={(e) => {
            setFile(e.target.files?.[0]?.name)
            e.target.value = ''
          }}
        />
        <Button variant="ghost" size="icon" aria-label="Attach a file or photo" onClick={() => picker.current?.click()}>
          <Paperclip className="size-5" />
        </Button>
        <div className="min-w-0 flex-1">
          {file && (
            <p className="mb-2 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-xs font-semibold">
              <FileText className="size-4 shrink-0 text-brand-600" />
              <span className="min-w-0 flex-1 truncate">{file}</span>
              <button type="button" aria-label="Remove attachment" onClick={() => setFile(undefined)} className="text-muted hover:text-ink">
                <X className="size-4" />
              </button>
            </p>
          )}
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder="Type a message" className={inputClass} />
        </div>
        <Button type="submit" size="icon" aria-label="Send">
          <SendHorizontal className="size-5" />
        </Button>
      </form>

      <Modal open={!!call} onClose={() => setCall(undefined)} size="sm">
        {call && <CallScreen video={call === 'video'} title={title} group={isGroup(t)} onEnd={() => setCall(undefined)} />}
      </Modal>
    </>
  )
}

/** Mock voice/video call: rings, connects, counts up. */
function CallScreen({ video, title, group, onEnd }: { video: boolean; title: string; group: boolean; onEnd: () => void }) {
  const [secs, setSecs] = useState(-1) // -1 while ringing
  const [muted, setMuted] = useState(false)
  const [camOff, setCamOff] = useState(false)

  useEffect(() => {
    const answer = setTimeout(() => setSecs(0), 1800)
    const tick = setInterval(() => setSecs((s) => (s < 0 ? s : s + 1)), 1000)
    return () => {
      clearTimeout(answer)
      clearInterval(tick)
    }
  }, [])

  const status = secs < 0 ? 'Ringing…' : `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`
  const round = 'grid size-12 place-items-center rounded-full transition'
  return (
    <div className="text-center">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-ink text-white">
        <div>
          {group ? (
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-white/10">
              <Users className="size-7" />
            </span>
          ) : (
            <Avatar name={title} size="lg" className="mx-auto" />
          )}
          <p className="mt-3 px-4 font-bold">{title}</p>
          <p className="text-sm text-white/70" aria-live="polite">
            {video ? 'Video call' : 'Voice call'} · {status}
          </p>
        </div>
        {video && (
          <span className="absolute bottom-3 right-3 grid h-16 w-12 place-items-center rounded-lg bg-white/15 text-[10px] font-semibold">{camOff ? 'Camera off' : 'You'}</span>
        )}
      </div>
      <div className="mt-5 flex justify-center gap-4">
        <button type="button" onClick={() => setMuted((m) => !m)} aria-pressed={muted} aria-label={muted ? 'Unmute' : 'Mute'} className={cn(round, muted ? 'bg-ink text-white' : 'bg-canvas hover:bg-line')}>
          {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
        </button>
        {video && (
          <button type="button" onClick={() => setCamOff((c) => !c)} aria-pressed={camOff} aria-label={camOff ? 'Turn camera on' : 'Turn camera off'} className={cn(round, camOff ? 'bg-ink text-white' : 'bg-canvas hover:bg-line')}>
            {camOff ? <VideoOff className="size-5" /> : <Video className="size-5" />}
          </button>
        )}
        <button type="button" onClick={onEnd} aria-label="End call" className={cn(round, 'bg-rose-500 text-white hover:bg-rose-600')}>
          <PhoneOff className="size-5" />
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">Demo call. The live product runs calls on a ready-made chat and video service.</p>
    </div>
  )
}
