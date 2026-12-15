import { useState } from 'react'
import { useContractText } from '../../locales/contract-text'
import { useContractApi } from '../../hooks/useContract'
import { readAsDataUrl } from '../../utils/read-as-data-url'

const MAX_FILE_BYTES = 1024 * 1024
const ACCEPTED_FILES = '.pdf,.doc,.docx,.hwp,.hwpx,.png,.jpg,.jpeg'

interface ContractAttachmentProps {
  contractId: string
  fileName: string
  canUpload: boolean
  disabled: boolean
  onUpload: (file: { fileName: string; dataUrl: string }) => void
}

/** 계약서 파일 하나. 새로 올리면 바뀐다 */
export function ContractAttachment({ contractId, fileName, canUpload, disabled, onUpload }: ContractAttachmentProps) {
  const text = useContractText()
  const api = useContractApi()
  const [error, setError] = useState('')

  async function upload(file: File | undefined) {
    setError('')
    if (file === undefined) return
    if (file.size > MAX_FILE_BYTES) {
      setError(text('errTooLarge'))
      return
    }
    try {
      onUpload({ fileName: file.name, dataUrl: await readAsDataUrl(file) })
    } catch {
      setError(text('errRead'))
    }
  }

  async function download() {
    setError('')
    try {
      const file = await api.file(contractId)
      const link = document.createElement('a')
      link.href = file.dataUrl
      link.download = file.fileName
      link.click()
    } catch {
      setError(text('loadFailed'))
    }
  }

  return (
    <div className="emp-panel">
      <h3>{text('attachment')}</h3>
      {fileName === '' ? (
        <p>{text('noAttachment')}</p>
      ) : (
        <p>
          {fileName}{' '}
          <button type="button" onClick={() => void download()}>
            {text('download')}
          </button>
        </p>
      )}
      {canUpload && (
        <label>
          {text('attach')}{' '}
          <input type="file" accept={ACCEPTED_FILES} disabled={disabled} onChange={(event) => void upload(event.target.files?.[0])} />
        </label>
      )}
      {error !== '' && <p role="alert">{error}</p>}
    </div>
  )
}
