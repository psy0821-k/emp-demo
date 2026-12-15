import { todayKey } from '../../utils/date-key'
import type { DateRangeValue } from '../../utils/date-range'
import { useDateRangeText } from '../../locales/date-range-text'
import { DEFAULT_QUICK_RANGES, isQuickRangeId } from '../../utils/quick-ranges'
import type { QuickRangePreset } from '../../utils/quick-ranges'

interface QuickRangeButtonsProps {
  /** 버튼을 누르면 계산한 기간을 넘긴다 */
  onSelect: (range: DateRangeValue) => void
  /** 보일 항목. 없으면 기본 6종. 직접 만든 항목은 { id, label, resolve }로 더한다 */
  presets?: readonly QuickRangePreset[] | undefined
  /** 기준일(YYYY-MM-DD). 없으면 사용자 기기의 오늘 */
  today?: string | undefined
}

/** 오늘, 최근 7일처럼 버튼 한 번으로 기간을 채우는 부품 */
export function QuickRangeButtons({ onSelect, presets = DEFAULT_QUICK_RANGES, today }: QuickRangeButtonsProps) {
  const text = useDateRangeText()

  return (
    <div role="group" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {presets.map((preset) => (
        <button key={preset.id} type="button" onClick={() => onSelect(preset.resolve(today ?? todayKey()))}>
          {preset.label ?? (isQuickRangeId(preset.id) ? text(preset.id) : preset.id)}
        </button>
      ))}
    </div>
  )
}
