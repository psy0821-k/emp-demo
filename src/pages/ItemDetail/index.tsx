import { useState } from 'react'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { Link, useParams } from 'react-router'
import { ActiveAction } from '../../item/active-action'
import { ITEM_ID_PARAM, itemRoute } from '../../configs/item-config'
import { fieldText } from '../../item/item-format'
import { ITEM_FIELDS } from '../../item/item-fields'
import { ItemHistory } from '../../item/item-history'
import { ItemImage } from '../../item/item-image'
import { ItemPartnerPrices } from '../../item/item-partner-prices'
import { useItemText } from '../../item/item-text'
import { useItem } from '../../hooks/useItems'

interface ItemDetailPageProps {
  /** 수정, 폐지 버튼을 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

/**
 * 품목 상세. 폐지한 품목는 수정 버튼 없이 "폐지" 상태로 보이고 다시 사용할 수 있다.
 * 불러오지 못하면 오류와 다시 시도만 보인다.
 */
export function ItemDetailPage({ canEdit = false }: ItemDetailPageProps) {
  const text = useItemText()
  const { [ITEM_ID_PARAM]: itemId = '' } = useParams()
  const item = useItem(itemId)
  const [notice, setNotice] = useState('')

  return (
    <section aria-labelledby="item-detail-title">
      <PageHeader titleId="item-detail-title" title={text('detailTitle')}>
        <Link to={itemRoute('list')} className="emp-button">
          {text('backToList')}
        </Link>
        {canEdit && item.isSuccess && item.data.active && (
          <Link to={itemRoute('edit', item.data.id)} className="emp-button emp-button--primary">
            {text('edit')}
          </Link>
        )}
      </PageHeader>
      {item.isPending && <p role="status">{text('loading')}</p>}
      {item.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void item.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {item.isSuccess && (
        <>
          <div className="emp-panel">
            <ItemImage item={item.data} canEdit={canEdit} />
            <dl>
              <dt>{text('itemCode')}</dt>
              <dd>{item.data.itemCode}</dd>
              {ITEM_FIELDS.map((field) => (
                <div key={field.key}>
                  <dt>{field.label}</dt>
                  <dd>{fieldText(item.data, field, text)}</dd>
                </div>
              ))}
              <dt>{text('status')}</dt>
              <dd>
                <StatusBadge tone={item.data.active ? 'ok' : 'neutral'}>
                  {text(item.data.active ? 'activeInUse' : 'activeClosed')}
                </StatusBadge>
              </dd>
            </dl>
          </div>
          {canEdit && (
            <div className="emp-actions">
              <ActiveAction item={item.data} onDone={setNotice} />
            </div>
          )}
          <p role="status">{notice}</p>
          <ItemPartnerPrices item={item.data} canEdit={canEdit} />
          <ItemHistory itemId={item.data.id} />
        </>
      )}
    </section>
  )
}
