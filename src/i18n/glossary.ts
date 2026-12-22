import { useSyncExternalStore } from 'react'

/** 서버에 등록한 이름(한국어) → 영어. 관리자가 번역 관리 화면에서 입력한 값이다 */
let glossary: Readonly<Record<string, string>> = {}
let version = 0
const listeners = new Set<() => void>()

const sameGlossary = (a: Readonly<Record<string, string>>, b: Readonly<Record<string, string>>) => {
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key])
}

/** 서버에서 받은 번역 목록을 반영한다. 내용이 같으면 아무것도 하지 않는다 */
export function setGlossary(next: Readonly<Record<string, string>>): void {
  if (sameGlossary(glossary, next)) return
  glossary = next
  version += 1
  listeners.forEach((listener) => listener())
}

/** 등록 데이터의 영어 번역. 없으면 undefined */
export function findGlossary(name: string): string | undefined {
  return glossary[name]
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 번역 목록이 바뀔 때마다 달라지는 번호. 화면을 다시 그리는 데 쓴다 */
export function useGlossaryVersion(): number {
  return useSyncExternalStore(subscribe, () => version)
}
