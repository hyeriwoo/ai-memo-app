'use client'

import { useEffect, useCallback, useState } from 'react'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import { MemoMarkdownPreview } from '@/components/MemoMarkdown'

interface MemoDetailModalProps {
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
  onUpdateTags: (id: string, tags: string[]) => void
}

export default function MemoDetailModal({
  memo,
  onClose,
  onEdit,
  onDelete,
  onUpdateTags,
}: MemoDetailModalProps) {
  const [summaryText, setSummaryText] = useState<string | null>(null)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const [generatedTags, setGeneratedTags] = useState<string[]>([])
  const [tagLoading, setTagLoading] = useState(false)
  const [tagError, setTagError] = useState<string | null>(null)

  const handleBackdropClick = useCallback(() => {
    onClose()
  }, [onClose])

  const handlePanelClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
  }, [])

  useEffect(() => {
    if (!memo) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [memo, onClose])

  useEffect(() => {
    setSummaryText(null)
    setSummaryError(null)
    setSummaryLoading(false)
    setGeneratedTags([])
    setTagLoading(false)
    setTagError(null)
  }, [memo?.id])

  const handleSummarize = useCallback(async () => {
    if (!memo) return
    setSummaryLoading(true)
    setSummaryError(null)
    try {
      const res = await fetch('/api/memos/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: memo.title,
          content: memo.content,
        }),
      })
      const data: unknown = await res.json().catch(() => ({}))
      if (!res.ok) {
        const errMsg =
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `요약 요청 실패 (${res.status})`
        setSummaryError(errMsg)
        setSummaryText(null)
        return
      }
      if (
        typeof data === 'object' &&
        data !== null &&
        'summary' in data &&
        typeof (data as { summary: unknown }).summary === 'string'
      ) {
        setSummaryText((data as { summary: string }).summary)
      } else {
        setSummaryError('응답 형식이 올바르지 않습니다.')
      }
    } catch {
      setSummaryError('네트워크 오류가 발생했습니다.')
      setSummaryText(null)
    } finally {
      setSummaryLoading(false)
    }
  }, [memo])

  const handleGenerateTags = useCallback(async () => {
    if (!memo) return
    setTagLoading(true)
    setTagError(null)
    try {
      const res = await fetch('/api/memos/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: memo.title,
          content: memo.content,
        }),
      })
      const data: unknown = await res.json().catch(() => ({}))
      if (!res.ok) {
        const errMsg =
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `태그 생성 실패 (${res.status})`
        setTagError(errMsg)
        setGeneratedTags([])
        return
      }
      if (
        typeof data === 'object' &&
        data !== null &&
        'tags' in data &&
        Array.isArray((data as { tags: unknown }).tags)
      ) {
        const tags = ((data as { tags: unknown[] }).tags || []).filter(
          (tag): tag is string => typeof tag === 'string' && tag.trim().length > 0
        )
        setGeneratedTags(tags)
      } else {
        setTagError('응답 형식이 올바르지 않습니다.')
      }
    } catch {
      setTagError('네트워크 오류가 발생했습니다.')
      setGeneratedTags([])
    } finally {
      setTagLoading(false)
    }
  }, [memo])

  const handleApplyGeneratedTags = useCallback(() => {
    if (!memo || generatedTags.length === 0) return
    const merged = [...new Set([...memo.tags, ...generatedTags])]
    onUpdateTags(memo.id, merged)
  }, [generatedTags, memo, onUpdateTags])

  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }, [])

  const getCategoryColor = useCallback((category: string) => {
    const colors = {
      personal: 'bg-blue-100 text-blue-800',
      work: 'bg-green-100 text-green-800',
      study: 'bg-purple-100 text-purple-800',
      idea: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800',
    }
    return colors[category as keyof typeof colors] || colors.other
  }, [])

  if (!memo) return null

  return (
    <div
      role="presentation"
      data-testid="memo-detail-modal"
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="memo-detail-title"
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={handlePanelClick}
      >
        <div className="p-6">
          <div className="flex justify-between items-start gap-4 mb-4">
            <h2
              id="memo-detail-title"
              className="text-xl font-semibold text-gray-900 flex-1 break-words"
            >
              {memo.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="닫기"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
            >
              {MEMO_CATEGORIES[memo.category as keyof typeof MEMO_CATEGORIES] ||
                memo.category}
            </span>
            <span className="text-xs text-gray-500">
              수정 {formatDate(memo.updatedAt)}
            </span>
          </div>

          <div className="mb-6 text-sm leading-relaxed break-words [&_.wmde-markdown]:bg-transparent">
            <MemoMarkdownPreview source={memo.content} />
          </div>

          <div className="mb-6 rounded-lg border border-indigo-100 bg-indigo-50/60 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-indigo-950">AI 요약</h3>
              <button
                type="button"
                data-testid="memo-detail-summarize-btn"
                onClick={handleSummarize}
                disabled={summaryLoading || !memo.content.trim()}
                className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {summaryLoading ? (
                  <>
                    <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    요약 중…
                  </>
                ) : (
                  <>
                    <svg
                      className="mr-1.5 h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    요약 생성
                  </>
                )}
              </button>
            </div>
            {summaryError && (
              <p className="text-sm text-red-700" role="alert">
                {summaryError}
              </p>
            )}
            {summaryText && !summaryError && (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-indigo-950">
                {summaryText}
              </p>
            )}
            {!summaryText && !summaryError && !summaryLoading && (
              <p className="text-xs text-indigo-800/70">
                버튼을 눌러 Gemini로 메모 본문을 요약합니다.
              </p>
            )}
          </div>

          <div className="mb-6 rounded-lg border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-emerald-950">AI 태그 자동 생성</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="memo-detail-generate-tags-btn"
                  onClick={handleGenerateTags}
                  disabled={tagLoading || !memo.content.trim()}
                  className="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {tagLoading ? (
                    <>
                      <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      생성 중…
                    </>
                  ) : (
                    '태그 생성'
                  )}
                </button>
                <button
                  type="button"
                  data-testid="memo-detail-apply-tags-btn"
                  onClick={handleApplyGeneratedTags}
                  disabled={generatedTags.length === 0}
                  className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  태그 적용
                </button>
              </div>
            </div>
            {tagError && (
              <p className="text-sm text-red-700" role="alert">
                {tagError}
              </p>
            )}
            {generatedTags.length > 0 && !tagError && (
              <div className="flex flex-wrap gap-2">
                {generatedTags.map(tag => (
                  <span
                    key={tag}
                    className="rounded-md bg-emerald-200 px-2 py-1 text-xs font-medium text-emerald-950"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            {generatedTags.length === 0 && !tagError && !tagLoading && (
              <p className="text-xs text-emerald-800/70">
                메모 내용을 분석해 추천 태그를 생성합니다.
              </p>
            )}
          </div>

          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-8">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              data-testid="memo-detail-edit-btn"
              onClick={() => {
                onEdit(memo)
                onClose()
              }}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <svg
                className="w-4 h-4 mr-2"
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
              편집
            </button>
            <button
              type="button"
              data-testid="memo-detail-delete-btn"
              onClick={() => {
                if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
                  onDelete(memo.id)
                  onClose()
                }
              }}
              className="inline-flex items-center px-4 py-2 border border-red-200 text-red-700 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
            >
              <svg
                className="w-4 h-4 mr-2"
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
              삭제
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
