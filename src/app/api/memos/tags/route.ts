import { GoogleGenAI, Type } from '@google/genai'
import { NextResponse } from 'next/server'

const MODEL_ID = 'gemini-2.5-flash-lite'

function normalizeTags(tags: unknown[]): string[] {
  const deduped = new Set<string>()

  for (const tag of tags) {
    if (typeof tag !== 'string') continue
    const clean = tag.replace(/^#+/, '').trim()
    if (!clean) continue
    const normalized = clean.slice(0, 20)
    deduped.add(normalized)
    if (deduped.size >= 7) break
  }

  return [...deduped]
}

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
  const memoContent = typeof content === 'string' ? content.trim() : ''
  if (!memoContent) {
    return NextResponse.json({ error: '태그를 생성할 내용이 없습니다.' }, { status: 400 })
  }

  const memoTitle = typeof title === 'string' ? title.trim() : ''
  const prompt = [
    '다음 메모의 핵심 키워드 태그를 생성하세요.',
    '한국어 단어/짧은 구만 사용하고, 3~7개를 추천하세요.',
    '중복 없이 의미 있는 태그만 선택하세요.',
    '각 태그는 최대 20자 이내로 유지하세요.',
    '',
    `제목: ${memoTitle || '(제목 없음)'}`,
    '본문:',
    memoContent,
  ].join('\n')

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    })

    const rawText = response.text?.trim()
    if (!rawText) {
      return NextResponse.json(
        { error: '모델이 빈 응답을 반환했습니다.' },
        { status: 502 }
      )
    }

    const parsed: unknown = JSON.parse(rawText)
    if (!Array.isArray(parsed)) {
      return NextResponse.json(
        { error: '모델 응답이 배열 형식이 아닙니다.' },
        { status: 502 }
      )
    }

    const tags = normalizeTags(parsed)
    if (tags.length === 0) {
      return NextResponse.json(
        { error: '생성된 태그가 없습니다. 내용을 더 구체적으로 작성해보세요.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ tags })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '태그 생성 요청 처리 중 오류가 발생했습니다.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
