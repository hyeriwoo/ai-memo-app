import { GoogleGenAI } from '@google/genai'
import { NextResponse } from 'next/server'

const MODEL_ID = 'gemini-2.5-flash-lite'

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: '서버에 GEMINI_API_KEY가 설정되어 있지 않습니다.' },
      { status: 503 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: '요청 본문이 올바르지 않습니다.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  const { title, content } = body as { title?: unknown; content?: unknown }
  const rawContent = typeof content === 'string' ? content.trim() : ''
  if (!rawContent) {
    return NextResponse.json({ error: '요약할 내용이 없습니다.' }, { status: 400 })
  }

  const memoTitle = typeof title === 'string' ? title.trim() : ''

  const prompt = [
    '당신은 메모를 간결히 정리하는 도우미입니다.',
    '아래 메모를 한국어로 핵심만 담아 3~6문장 이내로 요약하세요.',
    '불필요한 서문(예: "이 메모는", "요약하면") 없이 본문만 작성하세요.',
    '마크다운 기호(#, **, ` 등)는 쓰지 말고 일반 문장만 사용하세요.',
    '',
    `제목: ${memoTitle || '(제목 없음)'}`,
    '',
    '본문:',
    rawContent,
  ].join('\n')

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
    })

    const text = response.text?.trim()
    if (!text) {
      return NextResponse.json(
        { error: '모델이 빈 응답을 반환했습니다.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ summary: text })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '요약 요청 처리 중 오류가 발생했습니다.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
