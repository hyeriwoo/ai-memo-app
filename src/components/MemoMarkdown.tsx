'use client'

import dynamic from 'next/dynamic'
import '@uiw/react-md-editor/markdown-editor.css'
import '@uiw/react-markdown-preview/markdown.css'

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), {
  ssr: false,
  loading: () => (
    <div
      className="min-h-[200px] animate-pulse rounded-lg bg-gray-100"
      aria-busy="true"
      aria-label="마크다운 편집기 로드 중"
    />
  ),
})

const MarkdownPreview = dynamic(() => import('@uiw/react-markdown-preview'), {
  ssr: false,
  loading: () => (
    <div
      className="min-h-[120px] animate-pulse rounded-lg bg-gray-50"
      aria-busy="true"
      aria-label="마크다운 미리보기 로드 중"
    />
  ),
})

interface MemoMarkdownEditorProps {
  value: string
  onChange: (value: string) => void
}

export function MemoMarkdownEditor({ value, onChange }: MemoMarkdownEditorProps) {
  return (
    <div data-color-mode="light" className="memo-md-editor w-full overflow-hidden rounded-lg border border-gray-300 [&_.w-md-editor]:border-0 [&_.w-md-editor]:rounded-none">
      <MDEditor
        value={value}
        onChange={val => onChange(val ?? '')}
        preview="live"
        height={400}
        visibleDragbar
        textareaProps={{
          placeholder: '마크다운으로 내용을 작성하세요',
        }}
        previewOptions={{
          disallowedElements: ['script', 'iframe'],
        }}
      />
    </div>
  )
}

interface MemoMarkdownPreviewProps {
  source: string
  className?: string
}

export function MemoMarkdownPreview({ source, className }: MemoMarkdownPreviewProps) {
  return (
    <div data-color-mode="light" className={className}>
      <MarkdownPreview source={source} style={{ whiteSpace: 'pre-wrap' }} />
    </div>
  )
}
