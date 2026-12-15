import { Link, useNavigate, useParams } from 'react-router'
import { PageHeader } from '../Header'
import { ITEM_ID_PARAM, itemRoute } from '../../configs/item-config'
import { ItemForm } from '../../components/Item'
import { useItemText } from '../../locales/item-text'
import { useItem } from '../../hooks/useItems'

/** 품목 등록 화면. 저장하면 만든 품목의 상세로 간다 */
export function ItemCreatePage() {
  const text = useItemText()
  const navigate = useNavigate()
  return (
    <section aria-labelledby="item-form-title">
      <PageHeader titleId="item-form-title" title={text('newTitle')} />
      <ItemForm
        item={null}
        onSaved={(saved, { imageFailed }) => void navigate(itemRoute('detail', saved.id), { state: { imageFailed } })}
        onCancel={() => void navigate(itemRoute('list'))}
      />
    </section>
  )
}

/**
 * 품목 수정 화면. 폐지한 품목는 폼을 열지 않고 안내만 보인다(서버도 수정을 거부해야 한다).
 * 불러오지 못하면 오류와 다시 시도만 보인다.
 */
export function ItemEditPage() {
  const text = useItemText()
  const navigate = useNavigate()
  const { [ITEM_ID_PARAM]: itemId = '' } = useParams()
  const item = useItem(itemId)

  return (
    <section aria-labelledby="item-form-title">
      <PageHeader titleId="item-form-title" title={text('editTitle')} />
      {item.isPending && <p role="status">{text('loading')}</p>}
      {item.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void item.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {item.isSuccess && !item.data.active && (
        <p role="alert">
          {text('closedLocked')} <Link to={itemRoute('detail', item.data.id)}>{text('detailTitle')}</Link>
        </p>
      )}
      {item.isSuccess && item.data.active && (
        <ItemForm
          key={item.data.id}
          item={item.data}
          onSaved={(saved, { imageFailed }) => void navigate(itemRoute('detail', saved.id), { state: { imageFailed } })}
          onCancel={() => void navigate(itemRoute('detail', item.data.id))}
        />
      )}
    </section>
  )
}
