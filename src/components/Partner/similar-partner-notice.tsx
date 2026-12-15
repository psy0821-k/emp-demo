import { Link } from 'react-router'
import { partnerRoute } from '../../configs/partner-config'
import { usePartnerText } from '../../locales/partner-text'
import type { Partner } from '../../types/partner-types'
import { readText } from '../../types/partner-types'

interface SimilarPartnerNoticeProps {
  partners: readonly Partner[]
}

/** 같은 이름의 거래처가 있을 때의 경고. 등록은 막지 않고 상세로 가는 링크만 준다 */
export function SimilarPartnerNotice({ partners }: SimilarPartnerNoticeProps) {
  const text = usePartnerText()
  if (partners.length === 0) return null
  return (
    <div role="status">
      <p>{text('similarTitle')}</p>
      <ul>
        {partners.map((partner) => (
          <li key={partner.id}>
            <Link to={partnerRoute('detail', partner.id)}>{readText(partner, 'name')}</Link> ({partner.partnerCode}
            {partner.active ? '' : `, ${text('activeClosed')}`})
          </li>
        ))}
      </ul>
    </div>
  )
}
