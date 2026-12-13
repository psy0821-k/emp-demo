import type { Asset } from './asset-api'
import { useAssetText } from './asset-text'

const PRINT_CLASS = 'asset-label-print'
/** 인쇄할 때는 라벨만 남긴다 */
const PRINT_STYLE = `@media print {
  body * { visibility: hidden; }
  .${PRINT_CLASS}, .${PRINT_CLASS} * { visibility: visible; }
  .${PRINT_CLASS} { position: absolute; top: 0; left: 0; }
}`

/** 자산에 붙이는 라벨: 관리 번호와 이름 */
export function AssetLabel({ asset }: { asset: Asset }) {
  const text = useAssetText()
  return (
    <>
      <style>{PRINT_STYLE}</style>
      <div className={PRINT_CLASS} style={{ display: 'inline-block', border: '1px solid', padding: '0.5rem 1rem', textAlign: 'center' }}>
        <strong style={{ fontSize: '1.5rem' }}>{asset.number}</strong>
        <div>{asset.name}</div>
      </div>
      <p>
        <button type="button" onClick={() => window.print()}>
          {text('printLabel')}
        </button>
      </p>
    </>
  )
}
