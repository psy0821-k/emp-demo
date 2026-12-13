import { useId } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { formatStatValue } from './stat-format'
import { useWidgetLocale, useWidgetText } from './widget-text'

interface StatCardProps {
  title: string
  /** 숫자는 언어 규칙에 맞게 서식을 넣고 문자열은 그대로 보인다. 없거나 비정상이면 "값 없음"이다 */
  value?: number | string | undefined
  /** 값 뒤에 붙는 단위(예: '명', '원') */
  unit?: string | undefined
  /** 큰 수를 줄여 보인다(예: 123만, 1.2M) */
  compact?: boolean | undefined
  /** 기본 'ready'. 불러오는 중이면 'loading', 실패하면 'error' */
  status?: 'ready' | 'loading' | 'error' | undefined
  /** 오류일 때 보일 문구. 없으면 기본 문구 */
  errorMessage?: string | undefined
  /** 있으면 오류일 때 다시 시도 버튼을 보인다 */
  onRetry?: (() => void) | undefined
  /** 값 아래에 끼워 넣을 내용(증감 표시, 스파크라인 등). 준비된 상태에서만 보인다 */
  children?: ReactNode
}

const CARD_STYLE: CSSProperties = {
  display: 'grid',
  gap: 4,
  padding: 16,
  border: '1px solid currentColor',
  borderRadius: 8,
}

/** 눈에는 보이지 않고 화면 낭독기만 읽는 글 */
const HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
}

const SKELETON_STYLE: CSSProperties = {
  display: 'block',
  width: '60%',
  height: '1.75rem',
  borderRadius: 4,
  background: 'currentColor',
  opacity: 0.15,
}

/**
 * 핵심 숫자를 보여 주는 카드. 불러오는 중, 오류, 값 없음을 서로 구분해서 보인다.
 * 값이 비정상일 때 0으로 바꾸지 않는다.
 */
export function StatCard({ title, value, unit, compact, status = 'ready', errorMessage, onRetry, children }: StatCardProps) {
  const titleId = useId()
  const text = useWidgetText()
  const locale = useWidgetLocale()
  const formatted = formatStatValue(value, { locale, compact })

  return (
    <div role="group" aria-labelledby={titleId} style={CARD_STYLE}>
      <span id={titleId} style={{ opacity: 0.75 }}>
        {title}
      </span>
      {status === 'loading' && (
        <div role="status" aria-busy="true">
          <span aria-hidden="true" style={SKELETON_STYLE} />
          <span style={HIDDEN_STYLE}>{text('loading')}</span>
        </div>
      )}
      {status === 'error' && (
        <div role="alert">
          <span>{errorMessage ?? text('error')}</span>
          {onRetry !== undefined && (
            <button type="button" onClick={onRetry} style={{ marginLeft: 8 }}>
              {text('retry')}
            </button>
          )}
        </div>
      )}
      {status === 'ready' && (
        <>
          {formatted === undefined ? (
            <div>
              <span aria-hidden="true" style={{ fontSize: '1.75rem' }}>
                -
              </span>
              <span style={HIDDEN_STYLE}>{text('noValue')}</span>
            </div>
          ) : (
            <div>
              <strong style={{ fontSize: '1.75rem' }}>{formatted}</strong>
              {unit !== undefined && <span> {unit}</span>}
            </div>
          )}
          {children}
        </>
      )}
    </div>
  )
}
