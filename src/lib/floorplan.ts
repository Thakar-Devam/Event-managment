// Floor-plan geometry for the Design Studio, in metres. Import-free so tests can run it directly with Node.

export type Kind = 'stage' | 'dance' | 'table' | 'bar' | 'buffet' | 'dj' | 'booth' | 'entrance'

export interface Placed {
  id: string
  kind: Kind
  x: number
  y: number
  w: number
  h: number
}

/** Default footprint of each item (width × depth). */
export const SIZES: Record<Kind, [number, number]> = {
  stage: [12, 5],
  dance: [9, 9],
  table: [2.4, 2.4],
  bar: [6, 2],
  buffet: [10, 2.5],
  dj: [3, 2],
  booth: [3.5, 3.5],
  entrance: [6, 1.2],
}

export const SEATS_PER_TABLE = 10
const PITCH = 3.6 // table + chairs + walking space
const CLEARANCE = 0.8

type Rect = Pick<Placed, 'x' | 'y' | 'w' | 'h'>
export const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
const grow = (r: Rect, m: number): Rect => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m })

/**
 * "AI" auto-arrange: stage and dance floor at the head of the venue, service points along the back wall,
 * an aisle from the entrance, then round tables filling the floor nearest the dance floor first.
 */
export function autoArrange(guests: number, width: number, depth: number) {
  const small = width < 35
  const put = (kind: Kind, x: number, y: number, w = SIZES[kind][0], h = SIZES[kind][1]): Placed => ({ id: kind, kind, x, y, w, h })
  const [stageW, stageH] = small ? [10, 4] : SIZES.stage
  const dance = small ? 7 : SIZES.dance[0]
  const mid = width / 2
  const fixed = [
    put('stage', mid - stageW / 2, 1, stageW, stageH),
    put('dance', mid - dance / 2, stageH + 2, dance, dance),
    put('dj', mid + stageW / 2 + 1, 2),
    put('booth', 1, 1),
    put('bar', 1, depth - 3),
    put('buffet', width - 11, depth - 3.5),
    put('entrance', mid - 3, depth - 1.2),
  ]
  const danceBottom = stageH + 2 + dance
  const aisle: Rect = { x: mid - 1.5, y: danceBottom, w: 3, h: depth - danceBottom }
  const blocked = [...fixed.map((f) => grow(f, CLEARANCE)), aisle]

  // a grid of table spots centred on the venue, keeping only the free ones
  const cols = Math.floor((width - 2 - SIZES.table[0]) / PITCH) + 1
  const x0 = (width - ((cols - 1) * PITCH + SIZES.table[0])) / 2
  const spots: Placed[] = []
  for (let y = 1; y + SIZES.table[1] <= depth - 1; y += PITCH) {
    for (let c = 0; c < cols; c++) {
      const spot = put('table', x0 + c * PITCH, y)
      if (!blocked.some((b) => overlaps(b, spot))) spots.push(spot)
    }
  }
  const cx = mid
  const cy = stageH + 2 + dance / 2
  spots.sort((a, b) => Math.hypot(a.x + a.w / 2 - cx, a.y + a.h / 2 - cy) - Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy))

  const need = Math.ceil(guests / SEATS_PER_TABLE)
  const tables = spots.slice(0, need).map((t, i) => ({ ...t, id: `t${i + 1}` }))
  return { items: [...fixed, ...tables], need, capacity: spots.length * SEATS_PER_TABLE, fits: tables.length >= need }
}
