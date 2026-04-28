import { Memo } from '@/types/memo'

/** 태그(없으면 카테고리) 기반으로 일관된 해시 */
function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i += 1) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export interface PostItPalette {
  card: string
  title: string
  meta: string
  tagPill: string
  categoryBadge: string
  actionBtn: string
  actionBtnDelete: string
  tape: string
}

const PALETTES: PostItPalette[] = [
  {
    card: 'from-amber-100 to-amber-50 border-amber-300/80',
    title: 'text-amber-950',
    meta: 'text-amber-900/65',
    tagPill: 'bg-amber-200/90 text-amber-950 border border-amber-400/50',
    categoryBadge: 'bg-amber-200/95 text-amber-950 border border-amber-400/40',
    actionBtn: 'text-amber-900/70 hover:bg-amber-300/50 hover:text-amber-950',
    actionBtnDelete: 'text-amber-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-amber-300/50 to-amber-200/30',
  },
  {
    card: 'from-rose-100 to-rose-50 border-rose-300/80',
    title: 'text-rose-950',
    meta: 'text-rose-900/65',
    tagPill: 'bg-rose-200/90 text-rose-950 border border-rose-400/50',
    categoryBadge: 'bg-rose-200/95 text-rose-950 border border-rose-400/40',
    actionBtn: 'text-rose-900/70 hover:bg-rose-300/50 hover:text-rose-950',
    actionBtnDelete: 'text-rose-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-rose-300/50 to-rose-200/30',
  },
  {
    card: 'from-emerald-100 to-emerald-50 border-emerald-300/80',
    title: 'text-emerald-950',
    meta: 'text-emerald-900/65',
    tagPill: 'bg-emerald-200/90 text-emerald-950 border border-emerald-400/50',
    categoryBadge: 'bg-emerald-200/95 text-emerald-950 border border-emerald-400/40',
    actionBtn: 'text-emerald-900/70 hover:bg-emerald-300/50 hover:text-emerald-950',
    actionBtnDelete: 'text-emerald-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-emerald-300/50 to-emerald-200/30',
  },
  {
    card: 'from-sky-100 to-sky-50 border-sky-300/80',
    title: 'text-sky-950',
    meta: 'text-sky-900/65',
    tagPill: 'bg-sky-200/90 text-sky-950 border border-sky-400/50',
    categoryBadge: 'bg-sky-200/95 text-sky-950 border border-sky-400/40',
    actionBtn: 'text-sky-900/70 hover:bg-sky-300/50 hover:text-sky-950',
    actionBtnDelete: 'text-sky-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-sky-300/50 to-sky-200/30',
  },
  {
    card: 'from-violet-100 to-violet-50 border-violet-300/80',
    title: 'text-violet-950',
    meta: 'text-violet-900/65',
    tagPill: 'bg-violet-200/90 text-violet-950 border border-violet-400/50',
    categoryBadge: 'bg-violet-200/95 text-violet-950 border border-violet-400/40',
    actionBtn: 'text-violet-900/70 hover:bg-violet-300/50 hover:text-violet-950',
    actionBtnDelete: 'text-violet-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-violet-300/50 to-violet-200/30',
  },
  {
    card: 'from-orange-100 to-orange-50 border-orange-300/80',
    title: 'text-orange-950',
    meta: 'text-orange-900/65',
    tagPill: 'bg-orange-200/90 text-orange-950 border border-orange-400/50',
    categoryBadge: 'bg-orange-200/95 text-orange-950 border border-orange-400/40',
    actionBtn: 'text-orange-900/70 hover:bg-orange-300/50 hover:text-orange-950',
    actionBtnDelete: 'text-orange-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-orange-300/50 to-orange-200/30',
  },
  {
    card: 'from-lime-100 to-lime-50 border-lime-300/80',
    title: 'text-lime-950',
    meta: 'text-lime-900/65',
    tagPill: 'bg-lime-200/90 text-lime-950 border border-lime-400/50',
    categoryBadge: 'bg-lime-200/95 text-lime-950 border border-lime-400/40',
    actionBtn: 'text-lime-900/70 hover:bg-lime-300/50 hover:text-lime-950',
    actionBtnDelete: 'text-lime-900/70 hover:bg-red-100 hover:text-red-700',
    tape: 'from-lime-300/50 to-lime-200/30',
  },
]

function colorKeyFromMemo(memo: Memo): string {
  if (memo.tags.length > 0) {
    return [...memo.tags].sort().join('|')
  }
  return `cat:${memo.category}`
}

export function getPostItPalette(memo: Memo): PostItPalette {
  const idx = hashString(colorKeyFromMemo(memo)) % PALETTES.length
  return PALETTES[idx]!
}

/** 메모 ID 기준으로 -2° ~ 2° 기울기 (카드마다 고정) */
export function getPostItTiltDegrees(memoId: string): number {
  const n = hashString(memoId) % 5
  return n - 2
}
