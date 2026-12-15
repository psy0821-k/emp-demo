import { useState } from 'react'
import { openAddressSearch } from './postcode'

interface AddressSearchButtonProps {
  label: string
  /** 검색 서비스를 열지 못했을 때의 안내. 주소는 직접 입력할 수 있다 */
  errorMessage: string
  onPick: (address: string) => void
}

export function AddressSearchButton({ label, errorMessage, onPick }: AddressSearchButtonProps) {
  const [failed, setFailed] = useState(false)
  return (
    <p>
      <button
        type="button"
        onClick={() => {
          setFailed(false)
          openAddressSearch(onPick).catch(() => setFailed(true))
        }}
      >
        {label}
      </button>
      {failed && <span role="alert"> {errorMessage}</span>}
    </p>
  )
}
