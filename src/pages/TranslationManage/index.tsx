import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { z } from 'zod'
import { ApiError } from '../../api/api-error'
import { Pagination } from '../../components/List'
import { TableHead } from '../../components/TableHead'
import { TRANSLATION_KINDS, TRANSLATION_PAGE_SIZE, TRANSLATION_PATH, TRANSLATION_TEXT_MAX } from '../../configs/translation-config'
import type { TranslationKind } from '../../configs/translation-config'
import { useTranslationConnection } from '../../contexts/TranslationContext'
import { useDebounce } from '../../hooks/useDebounce'
import { loadGlossary } from '../../i18n/load-glossary'
import { useTranslationText } from '../../locales/translation-text'
import type { TranslationInput } from '../../types/translation-types'
import { getTotalPages } from '../../utils/page-params'
import { PageHeader } from '../Header'

const COLUMNS = ['kind', 'ko', 'en', 'actions'] as const
const TRANSLATIONS_KEY = ['translations'] as const

const entrySchema = z.object({ id: z.string(), kind: z.enum(TRANSLATION_KINDS), ko: z.string(), en: z.string() })
const pageSchema = z.object({ items: z.array(entrySchema), totalCount: z.number().int().nonnegative() })

const KIND_TEXT_KEYS = {
  department: 'kindDepartment',
  position: 'kindPosition',
  itemCategory: 'kindItemCategory',
  unit: 'kindUnit',
  warehouse: 'kindWarehouse',
  role: 'kindRole',
  other: 'kindOther',
} as const

const EMPTY_FORM: TranslationInput = { kind: 'department', ko: '', en: '' }

/** 번역 관리: 서버에 등록한 이름(부서, 직급, 품목 분류 등)의 영어 이름을 보고 추가, 수정, 삭제한다 */
export function TranslationManagePage() {
  const text = useTranslationText()
  const { client } = useTranslationConnection()
  const queryClient = useQueryClient()
  const [kind, setKind] = useState<TranslationKind | ''>('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState<string | undefined>()
  const [form, setForm] = useState<TranslationInput>(EMPTY_FORM)
  const [message, setMessage] = useState<string | undefined>()
  const [removingId, setRemovingId] = useState<string | undefined>()
  const q = useDebounce(keyword)

  const list = useQuery({
    queryKey: [...TRANSLATIONS_KEY, kind, q, page],
    queryFn: async ({ signal }) =>
      pageSchema.parse(
        await client.get(TRANSLATION_PATH, {
          query: { ...(kind === '' ? {} : { kind }), ...(q === '' ? {} : { q }), page, size: TRANSLATION_PAGE_SIZE },
          signal,
        }),
      ),
    staleTime: 0,
    placeholderData: keepPreviousData,
  })

  // 목록을 새로 받고, 화면 전체의 이름에도 바뀐 번역을 반영한다
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: TRANSLATIONS_KEY })
    await loadGlossary()
  }
  const showError = (error: unknown) =>
    setMessage(error instanceof ApiError && error.status === 409 ? text('duplicate') : text('requestFailed'))
  const save = useMutation({
    mutationFn: (input: TranslationInput) =>
      editingId === undefined
        ? client.post(TRANSLATION_PATH, input)
        : client.put(`${TRANSLATION_PATH}/${encodeURIComponent(editingId)}`, input),
    onSuccess: () => {
      setMessage(text('saved'))
      setEditingId(undefined)
      setForm(EMPTY_FORM)
    },
    onError: showError,
    onSettled: refresh,
  })
  const remove = useMutation({
    mutationFn: (id: string) => client.delete(`${TRANSLATION_PATH}/${encodeURIComponent(id)}`),
    onSuccess: () => {
      setMessage(text('removed'))
      setRemovingId(undefined)
    },
    onError: showError,
    onSettled: refresh,
  })

  const formError = form.ko.trim() === '' ? text('koRequired') : form.en.trim() === '' ? text('enRequired') : undefined
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage(undefined)
    if (save.isPending || formError !== undefined) {
      if (formError !== undefined) setMessage(formError)
      return
    }
    save.mutate({ ...form, ko: form.ko.trim(), en: form.en.trim() })
  }
  const totalPages = list.data === undefined ? 0 : (getTotalPages(list.data.totalCount, TRANSLATION_PAGE_SIZE) ?? 0)

  return (
    <section aria-labelledby="translation-title">
      <PageHeader titleId="translation-title" title={text('pageTitle')} />
      <p>{text('intro')}</p>

      <form className="emp-toolbar" onSubmit={submit}>
        <label>
          {text('kind')}{' '}
          <select value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value as TranslationKind })}>
            {TRANSLATION_KINDS.map((value) => (
              <option key={value} value={value}>
                {text(KIND_TEXT_KEYS[value])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('ko')}{' '}
          <input maxLength={TRANSLATION_TEXT_MAX} value={form.ko} onChange={(event) => setForm({ ...form, ko: event.target.value })} />
        </label>
        <label>
          {text('en')}{' '}
          <input maxLength={TRANSLATION_TEXT_MAX} value={form.en} onChange={(event) => setForm({ ...form, en: event.target.value })} />
        </label>
        <button type="submit" disabled={save.isPending}>
          {editingId === undefined ? text('add') : text('save')}
        </button>
        {editingId !== undefined && (
          <button
            type="button"
            onClick={() => {
              setEditingId(undefined)
              setForm(EMPTY_FORM)
              setMessage(undefined)
            }}
          >
            {text('cancel')}
          </button>
        )}
      </form>
      {message !== undefined && <p role="status">{message}</p>}

      <div className="emp-toolbar">
        <label>
          {text('kindFilter')}{' '}
          <select
            value={kind}
            onChange={(event) => {
              setKind(event.target.value as TranslationKind | '')
              setPage(1)
            }}
          >
            <option value="">{text('kindAll')}</option>
            {TRANSLATION_KINDS.map((value) => (
              <option key={value} value={value}>
                {text(KIND_TEXT_KEYS[value])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('search')}{' '}
          <input
            type="search"
            placeholder={text('searchHint')}
            maxLength={TRANSLATION_TEXT_MAX}
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value)
              setPage(1)
            }}
          />
        </label>
      </div>

      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void list.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {list.data?.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table aria-busy={list.isPlaceholderData}>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((entry) => (
                <tr key={entry.id}>
                  <td>{text(KIND_TEXT_KEYS[entry.kind])}</td>
                  <td>{entry.ko}</td>
                  <td>{entry.en}</td>
                  <td>
                    {removingId === entry.id ? (
                      <span>
                        {text('confirmRemove')}{' '}
                        <button type="button" onClick={() => remove.mutate(entry.id)} disabled={remove.isPending}>
                          {text('confirmRemoveButton')}
                        </button>{' '}
                        <button type="button" onClick={() => setRemovingId(undefined)}>
                          {text('cancel')}
                        </button>
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(entry.id)
                            setForm({ kind: entry.kind, ko: entry.ko, en: entry.en })
                            setMessage(undefined)
                          }}
                        >
                          {text('edit')}
                        </button>{' '}
                        <button type="button" onClick={() => setRemovingId(entry.id)}>
                          {text('remove')}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </section>
  )
}
