import { useState } from 'react'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { Link, useParams } from 'react-router'
import { formatBusinessNumber } from '../../inputs/business-number'
import { ActiveAction } from '../../partner/active-action'
import { PARTNER_ID_PARAM, partnerRoute } from '../../partner/partner-config'
import { PartnerContacts } from '../../partner/partner-contacts'
import { PartnerHistory } from '../../partner/partner-history'
import { PARTNER_FIELDS } from '../../partner/partner-fields'
import type { PartnerField } from '../../partner/partner-fields'
import { usePartnerText } from '../../partner/partner-text'
import type { PartnerText } from '../../partner/partner-text-keys'
import { readText } from '../../partner/partner-types'
import type { Partner } from '../../partner/partner-types'
import { usePartner } from '../../partner/use-partners'

/** 상세에 보일 값. 체크 항목은 예, 아니오이고 사업자등록번호는 하이픈을 넣어 보인다 */
function valueText(partner: Partner, field: PartnerField, text: PartnerText): string {
  const value = readText(partner, field.key)
  if (field.kind === 'checkbox') return value === 'true' ? text('yes') : text('no')
  if (field.kind === 'businessNumber') return formatBusinessNumber(value)
  return value
}

interface PartnerDetailPageProps {
  /** 수정, 폐지 버튼을 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

/**
 * 거래처 상세. 폐지한 거래처는 수정 버튼 없이 "폐지" 상태로 보이고 다시 사용할 수 있다.
 * 불러오지 못하면 오류와 다시 시도만 보인다.
 */
export function PartnerDetailPage({ canEdit = false }: PartnerDetailPageProps) {
  const text = usePartnerText()
  const { [PARTNER_ID_PARAM]: partnerId = '' } = useParams()
  const partner = usePartner(partnerId)
  const [notice, setNotice] = useState('')

  return (
    <section aria-labelledby="partner-detail-title">
      <PageHeader titleId="partner-detail-title" title={text('detailTitle')}>
        <Link to={partnerRoute('list')} className="emp-button">
          {text('backToList')}
        </Link>
        {canEdit && partner.isSuccess && partner.data.active && (
          <Link to={partnerRoute('edit', partner.data.id)} className="emp-button emp-button--primary">
            {text('edit')}
          </Link>
        )}
      </PageHeader>
      {partner.isPending && <p role="status">{text('loading')}</p>}
      {partner.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void partner.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {partner.isSuccess && (
        <>
          <div className="emp-panel">
            <dl>
              <dt>{text('partnerCode')}</dt>
              <dd>{partner.data.partnerCode}</dd>
              {PARTNER_FIELDS.map((field) => (
                <div key={field.key}>
                  <dt>{field.label}</dt>
                  <dd>{valueText(partner.data, field, text)}</dd>
                </div>
              ))}
              <dt>{text('status')}</dt>
              <dd>
                <StatusBadge tone={partner.data.active ? 'ok' : 'neutral'}>
                  {text(partner.data.active ? 'activeInUse' : 'activeClosed')}
                </StatusBadge>
              </dd>
            </dl>
          </div>
          {canEdit && (
            <div className="emp-actions">
              <ActiveAction partner={partner.data} onDone={setNotice} />
            </div>
          )}
          <p role="status">{notice}</p>
          <PartnerContacts partnerId={partner.data.id} isLocked={!partner.data.active} canEdit={canEdit} />
          <PartnerHistory partnerId={partner.data.id} />
        </>
      )}
    </section>
  )
}
