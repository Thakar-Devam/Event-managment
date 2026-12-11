// WhatsApp Business Platform rules (Meta's "Supported media types" and template components pages).

/** One media item per message, in a template's header. */
const MEDIA = [
  { kind: 'image', label: 'Images', exts: ['jpg', 'jpeg', 'png', 'webp'], mb: 5 },
  { kind: 'video', label: 'Videos', exts: ['mp4', '3gp'], mb: 16 },
  { kind: 'document', label: 'Documents', exts: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'], mb: 100 },
] as const

export type MediaKind = (typeof MEDIA)[number]['kind']

/** The `accept` list for a file input. */
export const WA_ACCEPT = MEDIA.flatMap((m) => m.exts.map((e) => `.${e}`)).join(',')

/** A template body holds at most 1,024 characters. */
export const WA_BODY_MAX = 1024

/** Whether WhatsApp will take this file as a message attachment, and as what. */
export function checkMedia(name: string, bytes: number): { kind: MediaKind } | { error: string } {
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  const rule = MEDIA.find((m) => (m.exts as readonly string[]).includes(ext))
  if (!rule) {
    if (ext === 'mov') return { error: 'WhatsApp doesn’t take .mov videos. Export it as MP4 first.' }
    return { error: 'WhatsApp can’t send this file type. Use an MP4 video, a JPG or PNG image, or a PDF or Office document.' }
  }
  if (bytes > rule.mb * 1024 * 1024) return { error: `${rule.label} can be up to ${rule.mb} MB on WhatsApp. This one is ${(bytes / 1024 / 1024).toFixed(1)} MB.` }
  return { kind: rule.kind }
}
