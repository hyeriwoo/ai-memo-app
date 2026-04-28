'use client'

import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import { getPostItPalette, getPostItTiltDegrees } from '@/utils/postItPalette'

interface MemoItemProps {
  memo: Memo
  onView: (memo: Memo) => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
}

export default function MemoItem({ memo, onView, onEdit, onDelete }: MemoItemProps) {
  const palette = getPostItPalette(memo)
  const tiltDeg = getPostItTiltDegrees(memo.id)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <article
      data-testid="memo-card"
      style={{ transform: `rotate(${tiltDeg}deg)` }}
      className={[
        'group relative cursor-pointer text-left',
        'min-h-[180px] rounded-sm border-2 bg-gradient-to-br p-5',
        'shadow-[4px_5px_0_rgba(15,23,42,0.08),2px_6px_12px_rgba(15,23,42,0.06)]',
        'transition duration-200 ease-out',
        'hover:-translate-y-1 hover:shadow-[6px_8px_0_rgba(15,23,42,0.1),4px_10px_20px_rgba(15,23,42,0.08)]',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500/40',
        palette.card,
      ].join(' ')}
      onClick={() => onView(memo)}
    >
      {/* 포스트잇 상단 테이프 */}
      <div
        className={[
          'pointer-events-none absolute left-1/2 top-2 z-0 h-3 w-14 -translate-x-1/2 rounded-sm',
          'bg-gradient-to-b opacity-90 shadow-sm',
          palette.tape,
        ].join(' ')}
        aria-hidden
      />

      <div className="relative z-[1] flex justify-between items-start gap-2 mb-3">
        <div className="min-w-0 flex-1">
          <h3
            className={['mb-2 line-clamp-2 text-lg font-bold leading-snug', palette.title].join(' ')}
          >
            {memo.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={[
                'rounded-full px-2 py-0.5 text-xs font-semibold',
                palette.categoryBadge,
              ].join(' ')}
            >
              {MEMO_CATEGORIES[memo.category as keyof typeof MEMO_CATEGORIES] ||
                memo.category}
            </span>
            <span className={`text-xs ${palette.meta}`}>{formatDate(memo.updatedAt)}</span>
          </div>
        </div>

        <div className="flex shrink-0 gap-1" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onEdit(memo)}
            className={[
              'rounded-md p-1.5 transition-colors',
              palette.actionBtn,
            ].join(' ')}
            title="편집"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
                onDelete(memo.id)
              }
            }}
            className={['rounded-md p-1.5 transition-colors', palette.actionBtnDelete].join(
              ' '
            )}
            title="삭제"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="relative z-[1] mb-4">
        <p className={`text-sm leading-relaxed line-clamp-3 ${palette.meta}`}>{memo.content}</p>
      </div>

      {memo.tags.length > 0 && (
        <div className="relative z-[1] flex flex-wrap gap-1.5">
          {memo.tags.map((tag, index) => (
            <span
              key={index}
              className={['rounded px-2 py-0.5 text-xs font-medium', palette.tagPill].join(
                ' '
              )}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}
