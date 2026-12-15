import { useState } from 'react'
import type { UploadValues } from '../../services/document-api'
import { ACCEPTED_FILES, MAX_FILE_BYTES } from '../../configs/document-config'
import { useDocumentText } from '../../locales/document-text'
import { readAsDataUrl } from '../../utils/read-as-data-url'

/** 파일 하나를 골라 올릴 값으로 바꾼다. 크기를 넘으면 고르지 않은 것으로 둔다 */
export function FilePicker({ onPick }: { onPick: (file: Omit<UploadValues, 'note'> | null) => void }) {
  const text = useDocumentText()
  const [error, setError] = useState('')

  async function pick(file: File | undefined) {
    onPick(null)
    setError('')
    if (file === undefined) return
    if (file.size > MAX_FILE_BYTES) {
      setError(text('errTooLarge'))
      return
    }
    try {
      onPick({ fileName: file.name, dataUrl: await readAsDataUrl(file) })
    } catch {
      setError(text('errRead'))
    }
  }

  return (
    <>
      <label>
        {text('file')} <input type="file" accept={ACCEPTED_FILES} onChange={(event) => void pick(event.target.files?.[0])} />
      </label>
      {error !== '' && <span role="alert"> {error}</span>}
    </>
  )
}
