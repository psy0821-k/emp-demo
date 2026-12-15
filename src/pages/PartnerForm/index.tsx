import { Link, useNavigate, useParams } from 'react-router'
import { PageHeader } from '../Header'
import { PARTNER_ID_PARAM, partnerRoute } from '../../partner/partner-config'
import { PartnerForm } from '../../partner/partner-form'
import { usePartnerText } from '../../partner/partner-text'
import { usePartner } from '../../partner/use-partners'

/** 거래처 등록 화면. 저장하면 만든 거래처의 상세로 간다 */
export function PartnerCreatePage() {
  const text = usePartnerText()
  const navigate = useNavigate()
  return (
    <section aria-labelledby="partner-form-title">
      <PageHeader titleId="partner-form-title" title={text('newTitle')} />
      <PartnerForm
        partner={null}
        onSaved={(saved) => void navigate(partnerRoute('detail', saved.id))}
        onCancel={() => void navigate(partnerRoute('list'))}
      />
    </section>
  )
}

/**
 * 거래처 수정 화면. 폐지한 거래처는 폼을 열지 않고 안내만 보인다(서버도 수정을 거부해야 한다).
 * 불러오지 못하면 오류와 다시 시도만 보인다.
 */
export function PartnerEditPage() {
  const text = usePartnerText()
  const navigate = useNavigate()
  const { [PARTNER_ID_PARAM]: partnerId = '' } = useParams()
  const partner = usePartner(partnerId)

  return (
    <section aria-labelledby="partner-form-title">
      <PageHeader titleId="partner-form-title" title={text('editTitle')} />
      {partner.isPending && <p role="status">{text('loading')}</p>}
      {partner.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void partner.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {partner.isSuccess && !partner.data.active && (
        <p role="alert">
          {text('closedLocked')} <Link to={partnerRoute('detail', partner.data.id)}>{text('detailTitle')}</Link>
        </p>
      )}
      {partner.isSuccess && partner.data.active && (
        <PartnerForm
          key={partner.data.id}
          partner={partner.data}
          onSaved={(saved) => void navigate(partnerRoute('detail', saved.id))}
          onCancel={() => void navigate(partnerRoute('detail', partner.data.id))}
        />
      )}
    </section>
  )
}
