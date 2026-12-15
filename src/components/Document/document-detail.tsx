import { useState } from 'react'
import type { DocumentItem, UploadValues } from '../../services/document-api'
import { useDocumentText } from '../../locales/document-text'
import { FilePicker } from './file-picker'

interface DocumentDetailProps {
  document: DocumentItem
  canEdit: boolean
  disabled: boolean
  onDownload: (version: number) => void
  onEdit: (values: { title: string; category: string }) => void
  onUpload: (values: UploadValues, reset: () => void) => void
}

/** 문서 한 건: 버전 목록과 내려받기, 제목·분류 수정, 새 버전 올리기 */
export function DocumentDetail({ document, canEdit, disabled, onDownload, onEdit, onUpload }: DocumentDetailProps) {
  const text = useDocumentText()
  const [info, setInfo] = useState({ title: document.title, category: document.category })
  const [file, setFile] = useState<Omit<UploadValues, 'note'> | null>(null)
  const [note, setNote] = useState('')
  // 올린 뒤에 파일 입력칸을 비우려고 key를 바꾼다
  const [formKey, setFormKey] = useState(0)

  return (
    <div className="emp-panel">
      <h3>{document.title}</h3>
      <ul className="emp-row-list">
        {[...document.versions].reverse().map((version) => (
          <li key={version.version}>
            v{version.version} {version.fileName} ({version.uploaderName}, {version.uploadedAt}) {version.note}{' '}
            <button type="button" onClick={() => onDownload(version.version)}>
              {text('download')}
            </button>
          </li>
        ))}
      </ul>
      {canEdit && (
        <>
          <form
            className="emp-op-form emp-flow"
            onSubmit={(event) => {
              event.preventDefault()
              onEdit(info)
            }}
          >
            <label>
              {text('title')}{' '}
              <input maxLength={100} value={info.title} onChange={(event) => setInfo({ ...info, title: event.target.value })} />
            </label>
            <label>
              {text('category')}{' '}
              <input maxLength={40} value={info.category} onChange={(event) => setInfo({ ...info, category: event.target.value })} />
            </label>
            <button type="submit" disabled={disabled || info.title.trim() === ''}>
              {text('saveInfo')}
            </button>
          </form>
          <form
            className="emp-op-form emp-flow"
            key={formKey}
            onSubmit={(event) => {
              event.preventDefault()
              if (file === null) return
              onUpload({ ...file, note }, () => {
                setFile(null)
                setNote('')
                setFormKey((current) => current + 1)
              })
            }}
          >
            <FilePicker onPick={setFile} />{' '}
            <label>
              {text('note')} <input maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <button type="submit" disabled={disabled || file === null}>
              {text('uploadVersion')}
            </button>
          </form>
        </>
      )}
    </div>
  )
}
