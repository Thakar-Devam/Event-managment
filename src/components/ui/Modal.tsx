import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  /** render as a full-height drawer on that side instead of a centred dialog */
  side?: 'left' | 'right'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  footer?: ReactNode
  children: ReactNode
}

const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

/** Native <dialog>: focus trap, Esc to close and the backdrop come from the browser. */
export function Modal({ open, onClose, title, side, size = 'md', footer, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        'bg-transparent p-0 text-ink backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]',
        side
          ? cn('fixed inset-y-0 m-0 h-dvh max-h-none w-[min(88vw,28rem)] max-w-none', side === 'right' ? 'left-auto right-0' : 'left-0 right-auto')
          : cn('m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)]', widths[size]),
      )}
    >
      {open && (
        <div className={cn('flex flex-col bg-white', side ? 'h-full' : 'max-h-[calc(100dvh-2rem)] rounded-3xl')}>
          {title && (
            <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <h2 id={titleId} className="text-lg font-bold tracking-tight">
                {title}
              </h2>
              <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-muted hover:bg-canvas hover:text-ink">
                <X className="size-5" />
              </button>
            </header>
          )}
          <div className="scroll-thin flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}
