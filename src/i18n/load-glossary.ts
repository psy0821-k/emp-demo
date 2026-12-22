import { z } from 'zod'
import { httpClient } from '../api/http-client-instance'
import { TRANSLATION_PATH } from '../configs/translation-config'
import { setGlossary } from './glossary'

const MAX_ENTRIES = 500
const responseSchema = z.object({ items: z.array(z.object({ ko: z.string(), en: z.string() })) })

/** 서버에 등록한 이름의 번역을 받아 화면 번역에 반영한다. 실패하면 있던 번역을 그대로 둔다(한국어 이름이 보인다) */
export async function loadGlossary(signal?: AbortSignal): Promise<void> {
  try {
    const { items } = responseSchema.parse(
      await httpClient.get(TRANSLATION_PATH, { query: { size: MAX_ENTRIES }, ...(signal ? { signal } : {}) }),
    )
    setGlossary(Object.fromEntries(items.map(({ ko, en }) => [ko, en])))
  } catch {
    // 번역을 받지 못해도 화면은 한국어 이름으로 동작한다
  }
}
