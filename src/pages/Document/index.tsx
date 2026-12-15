import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useMemo, useState } from 'react'
import { createDocumentApi } from '../../document/document-api'
import type { UploadValues } from '../../document/document-api'
import { useDocumentConnection } from '../../document/document-context'
import { DocumentDetail } from '../../document/document-detail'
import { useDocumentText } from '../../document/document-text'
import { FilePicker } from '../../document/file-picker'
import { useDebounce } from '../../hooks/useDebounce'
import { TableHead } from '../../page-layout/table-head'

const KEY = ['documents'] as const
const COLUMNS = ['title', 'category', 'file', 'version', 'updatedAt'] as const

function saveFile({ fileName, dataUrl }: { fileName: string; dataUrl: string }) {
  const link = window.document.createElement('a')
  link.href = dataUrl
  link.download = fileName
  link.click()
}

/** 문서함: 검색, 올리기, 버전 보기. 올리기와 수정은 canEdit(서버가 권한을 검증한다) */
export function DocumentPage({ canEdit }: { canEdit: boolean }) {
  const text = useDocumentText()
  const { client } = useDocumentConnection()
  const api = useMemo(() => createDocumentApi(client), [client])
  const queryClient = useQueryClient()
  const [keyword, setKeyword] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [info, setInfo] = useState({ title: '', category: '' })
  const [file, setFile] = useState<Omit<UploadValues, 'note'> | null>(null)
  const [formKey, setFormKey] = useState(0)
  const searchKeyword = useDebounce(keyword)
  const list = useQuery({ queryKey: [...KEY, searchKeyword], queryFn: ({ signal }) => api.list(searchKeyword, signal) })
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
  const selected = list.data?.items.find((item) => item.id === selectedId)

  return (
    <section aria-labelledby="document-title">
      <PageHeader titleId="document-title" title={text('pageTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('search')} <input type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        </label>
      </div>
      {action.isError && <p role="alert">{text('actionFailed')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <button type="button" aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>
                      {item.title}
                    </button>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.fileName}</td>
                  <td>v{item.latestVersion}</td>
                  <td>{item.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected !== undefined && (
        <DocumentDetail
          key={selected.id}
          document={selected}
          canEdit={canEdit}
          disabled={action.isPending}
          onDownload={(version) => action.mutate(async () => saveFile(await api.file(selected.id, version)))}
          onEdit={(values) => action.mutate(() => api.edit(selected.id, values))}
          onUpload={(values, reset) => action.mutate(() => api.addVersion(selected.id, values), { onSuccess: reset })}
        />
      )}
      {canEdit && (
        <form
          className="emp-op-form emp-flow emp-panel"
          key={formKey}
          onSubmit={(event) => {
            event.preventDefault()
            if (file === null) return
            action.mutate(() => api.add({ ...info, ...file, note: '' }), {
              onSuccess: () => {
                setInfo({ title: '', category: '' })
                setFile(null)
                setFormKey((current) => current + 1)
              },
            })
          }}
        >
          <h3>{text('addTitle')}</h3>
          <label>
            {text('title')}{' '}
            <input maxLength={100} value={info.title} onChange={(event) => setInfo({ ...info, title: event.target.value })} />
          </label>
          <label>
            {text('category')}{' '}
            <input maxLength={40} value={info.category} onChange={(event) => setInfo({ ...info, category: event.target.value })} />
          </label>
          <FilePicker onPick={setFile} />{' '}
          <button type="submit" disabled={action.isPending || file === null || info.title.trim() === ''}>
            {text('upload')}
          </button>
        </form>
      )}
    </section>
  )
}
