import { useMemo } from 'react'
import { createContractApi } from '../services/contract-api'
import { useContractConnection } from '../contexts/ContractContext'
import { useContractText } from '../contract/contract-text'
import { useMessageAction } from './useMessageAction'

/** 계약 관리 API. 연결이 바뀔 때만 다시 만든다 */
export function useContractApi() {
  const { client } = useContractConnection()
  return useMemo(() => createContractApi(client), [client])
}

/** 계약 관리을(를) 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useContractAction() {
  const text = useContractText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed') })
}
