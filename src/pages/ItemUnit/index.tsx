import { translateLabel } from '../../i18n/translate-label'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ActiveToggle, UNIT_NAME_MAX, validateName } from '../../components/Item'
import { DEFAULT_UNITS_PATH, itemPath } from '../../configs/item-config'
import { useItemConnection } from '../../contexts/ItemContext'
import { useItemText } from '../../locales/item-text'
import { createUnitApi } from '../../services/unit-api'
import { ITEMS_KEY } from '../../configs/query-keys'

interface UnitPageProps {
  /** 추가와 폐지를 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

const UNIT_LIST_KEY = [...ITEMS_KEY, 'unit-list'] as const

/** 단위 관리 화면: 단위 목록, 추가, 폐지와 다시 사용. 폐지한 단위는 품목 선택 상자에서 빠지고 기존 품목의 값은 남는다 */
export function UnitPage({ canEdit = false }: UnitPageProps) {
  const text = useItemText()
  const { client, unitsPath = DEFAULT_UNITS_PATH } = useItemConnection()
  const api = useMemo(() => createUnitApi(client, unitsPath), [client, unitsPath])
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState<string | undefined>()
  const [failed, setFailed] = useState(false)
  const list = useQuery({ queryKey: UNIT_LIST_KEY, queryFn: ({ signal }) => api.list(signal), staleTime: 0 })

  const create = useMutation({
    mutationFn: (value: string) => api.create(value),
    onSuccess: () => {
      setName('')
      setFailed(false)
    },
    onError: () => setFailed(true),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ITEMS_KEY }),
  })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (create.isPending) return
    const key = validateName(name, UNIT_NAME_MAX)
    setNameError(key === undefined ? undefined : text(key, { limit: UNIT_NAME_MAX }))
    if (key === undefined) create.mutate(name)
  }

  return (
    <section aria-labelledby="item-unit-title">
      <PageHeader titleId="item-unit-title" title={text('unitTitle')} />
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && (
        <div>
          <p role="alert">{text('unitLoadFailed')}</p>
          <button type="button" onClick={() => void list.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {list.isSuccess &&
        (list.data.length === 0 ? (
          <p className="emp-empty">{text('unitEmpty')}</p>
        ) : (
          <ul className="emp-row-list">
            {list.data.map((unit) => (
              <li key={unit.id} style={{ opacity: unit.active ? 1 : 0.6 }}>
                <span>
                  {translateLabel(unit.name)} {!unit.active && <StatusBadge>{text('inactiveMark')}</StatusBadge>}
                </span>
                <ActiveToggle
                  active={unit.active}
                  send={(active) => client.put<unknown>(itemPath(unitsPath, unit.id, 'active'), { active })}
                  question="unitCloseQuestion"
                  canEdit={canEdit}
                  onFailed={() => setFailed(true)}
                  subject={unit.name}
                />
              </li>
            ))}
          </ul>
        ))}
      {failed && <p role="alert">{text('unitChangeFailed')}</p>}
      {canEdit && (
        <form className="emp-toolbar" onSubmit={submit} noValidate aria-label={text('unitAdd')}>
          <label>
            {text('unitName')}{' '}
            <input
              name="name"
              value={name}
              autoComplete="off"
              aria-invalid={nameError === undefined ? undefined : true}
              onChange={(event) => {
                setName(event.target.value)
                setNameError(undefined)
              }}
            />
          </label>
          <button type="submit" disabled={create.isPending}>
            {text('unitAdd')}
          </button>
          {nameError !== undefined && <p role="alert">{nameError}</p>}
        </form>
      )}
    </section>
  )
}
