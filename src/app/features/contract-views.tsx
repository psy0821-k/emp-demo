import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { CONTRACT_ROUTES } from '../../contract/contract-config'
import { ContractClientContext } from '../../contract/contract-context'
import { ContractPage } from '../../contract/contract-page'
import { ContractDetailPage } from '../../contract/contract-detail-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

export function ContractProvider({ children }: { children: ReactNode }) {
  return <ContractClientContext.Provider value={connection}>{children}</ContractClientContext.Provider>
}

// 변경 버튼은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function ContractRoute() {
  return <ContractPage canEdit={useCanEdit(CONTRACT_ROUTES.list)} />
}

export function ContractDetailRoute() {
  return <ContractDetailPage canEdit={useCanEdit(CONTRACT_ROUTES.list)} />
}
