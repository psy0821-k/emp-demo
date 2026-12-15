import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useState } from 'react'
import { CONDITION_TEXT } from '../../inventory/condition-text'
import { useInventoryText } from '../../inventory/inventory-text'
import { STORAGE_CONDITIONS } from '../../inventory/inventory-types'
import type { StorageCondition, Warehouse } from '../../inventory/inventory-types'
import { useInventoryApi } from '../../hooks/useInventory'
import { INVENTORY_KEY } from '../../configs/query-keys'

const WAREHOUSES_KEY = [...INVENTORY_KEY, 'warehouses'] as const
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,20}$/

/** 위치 추가 한 줄. 이름이 비어 있으면 보내지 않는다 */
function LocationForm({ warehouse, onFailed }: { warehouse: Warehouse; onFailed: () => void }) {
  const text = useInventoryText()
  const api = useInventoryApi()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [condition, setCondition] = useState<StorageCondition>('ambient')
  const add = useMutation({
    mutationFn: () => api.addLocation(warehouse.id, { name: name.trim(), condition }),
    onSuccess: async () => {
      setName('')
      await queryClient.invalidateQueries({ queryKey: WAREHOUSES_KEY })
    },
    onError: onFailed,
  })
  return (
    <form
      className="emp-field-row"
      onSubmit={(event) => {
        event.preventDefault()
        if (name.trim() !== '' && !add.isPending) add.mutate()
      }}
    >
      <label>
        {text('locationName')} <input value={name} maxLength={30} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        {text('locationCondition')}{' '}
        <select
          value={condition}
          onChange={(event) => setCondition(STORAGE_CONDITIONS.find((value) => value === event.target.value) ?? 'ambient')}
        >
          {STORAGE_CONDITIONS.map((value) => (
            <option key={value} value={value}>
              {text(CONDITION_TEXT[value])}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={add.isPending}>
        {text(add.isPending ? 'busy' : 'locationAdd')}
      </button>
    </form>
  )
}

/**
 * 창고와 보관 위치 관리. 지우지 않고 사용 여부로 폐지한다(과거 기록 유지).
 * 화면은 입력 편의 검사만 하며 쓰기 권한과 중복 코드는 서버가 최종 검증한다.
 */
export function WarehousePage({ canEdit = false }: { canEdit?: boolean | undefined }) {
  const text = useInventoryText()
  const api = useInventoryApi()
  const queryClient = useQueryClient()
  const warehouses = useQuery({ queryKey: WAREHOUSES_KEY, queryFn: ({ signal }) => api.warehouses(signal) })
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [failed, setFailed] = useState(false)
  const refresh = () => queryClient.invalidateQueries({ queryKey: WAREHOUSES_KEY })
  const create = useMutation({
    mutationFn: () => api.createWarehouse({ code: code.trim(), name: name.trim() }),
    onSuccess: async () => {
      setCode('')
      setName('')
      setFailed(false)
      await refresh()
    },
    onError: () => setFailed(true),
  })
  const setActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => api.setWarehouseActive(id, active),
    onSuccess: async () => {
      setFailed(false)
      await refresh()
    },
    onError: () => setFailed(true),
  })
  const canCreate = CODE_PATTERN.test(code.trim()) && name.trim() !== '' && !create.isPending

  return (
    <section aria-labelledby="warehouse-title">
      <PageHeader titleId="warehouse-title" title={text('warehouseTitle')} />
      {failed && <p role="alert">{text('actionFailed')}</p>}
      {canEdit && (
        <form
          className="emp-toolbar"
          onSubmit={(event) => {
            event.preventDefault()
            if (canCreate) create.mutate()
          }}
        >
          <label>
            {text('warehouseCode')} <input value={code} maxLength={20} onChange={(event) => setCode(event.target.value)} />
          </label>
          <label>
            {text('warehouseName')} <input value={name} maxLength={50} onChange={(event) => setName(event.target.value)} />
          </label>
          <button type="submit" disabled={!canCreate}>
            {text(create.isPending ? 'busy' : 'warehouseAdd')}
          </button>
        </form>
      )}
      {warehouses.isPending && <p role="status">{text('loading')}</p>}
      {warehouses.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void warehouses.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {warehouses.isSuccess && warehouses.data.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {warehouses.isSuccess &&
        warehouses.data.map((warehouse) => (
          <article key={warehouse.id} aria-label={warehouse.name} className="emp-panel">
            <h3>
              {warehouse.name} ({warehouse.code}){' '}
              <StatusBadge tone={warehouse.active ? 'ok' : 'neutral'}>{text(warehouse.active ? 'inUse' : 'closed')}</StatusBadge>
            </h3>
            {canEdit && (
              <button
                type="button"
                disabled={setActive.isPending}
                onClick={() => setActive.mutate({ id: warehouse.id, active: !warehouse.active })}
              >
                {text(warehouse.active ? 'close' : 'reopen')}
              </button>
            )}
            {warehouse.locations.length === 0 ? (
              <p>{text('noLocations')}</p>
            ) : (
              <ul className="emp-row-list">
                {warehouse.locations.map((location) => (
                  <li key={location.id}>
                    <span>
                      {location.name} · {text(CONDITION_TEXT[location.condition])}
                    </span>
                    <StatusBadge tone={location.active ? 'ok' : 'neutral'}>{text(location.active ? 'inUse' : 'closed')}</StatusBadge>
                  </li>
                ))}
              </ul>
            )}
            {canEdit && warehouse.active && <LocationForm warehouse={warehouse} onFailed={() => setFailed(true)} />}
          </article>
        ))}
    </section>
  )
}
