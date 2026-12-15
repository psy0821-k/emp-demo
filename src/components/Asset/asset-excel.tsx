import { useQueryClient } from '@tanstack/react-query'
import { ExcelDownload } from '../../excel/excel-download'
import { useExcelText } from '../../locales/excel-text'
import { ExcelUpload } from '../../excel/excel-upload'
import type { RowResult } from '../../excel/parse-sheet'
import { toDateText } from '../../excel/xlsx'
import { ASSET_CATEGORIES } from '../../services/asset-api'
import type { AssetFilter, AssetValues } from '../../services/asset-api'
import { useAssetText } from '../../locales/asset-text'
import { useAssetApi, useAssetOptions } from '../../hooks/useAsset'
import { ASSET_KEY } from '../../configs/query-keys'

const COLUMNS = ['name', 'category', 'department', 'location', 'manager', 'purchasedAt', 'memo'] as const

/** 자산 목록의 엑셀 내려받기와 일괄 등록. 내려받기는 지금 조건의 결과를 담는다 */
export function AssetExcel({ filter, canEdit }: { filter: AssetFilter; canEdit: boolean }) {
  const text = useAssetText()
  const excelText = useExcelText()
  const api = useAssetApi()
  const options = useAssetOptions()
  const queryClient = useQueryClient()

  const load = async () => {
    const { items } = await api.list(filter)
    return {
      headers: [text('number'), ...COLUMNS.map((key) => text(key)), text('status')],
      rows: items.map((asset) => [
        asset.number,
        asset.name,
        text(asset.category),
        asset.departmentName,
        asset.location,
        asset.managerName,
        asset.purchasedAt,
        asset.memo,
        text(asset.status),
      ]),
    }
  }

  // 부서와 담당자는 이름으로 받아 id로 바꾼다. 같은 이름이 둘이면 고를 수 없어 거절한다. 관리 번호는 서버가 정한다
  const toValue = (cells: Record<string, string>): RowResult<AssetValues> => {
    const cell = (key: (typeof COLUMNS)[number]) => (cells[text(key)] ?? '').trim()
    const reject = (key: (typeof COLUMNS)[number], reason: 'required' | 'unknownName') => ({
      ok: false as const,
      message: `${text(key)}: ${excelText(reason)}`,
    })
    const category = ASSET_CATEGORIES.find((value) => text(value) === cell('category'))
    const departments = options.data?.departments.filter((row) => row.name === cell('department')) ?? []
    const managers = options.data?.employees.filter((row) => row.name === cell('manager')) ?? []
    if (cell('name') === '') return reject('name', 'required')
    if (category === undefined) return reject('category', 'unknownName')
    if (departments.length !== 1) return reject('department', 'unknownName')
    if (cell('manager') !== '' && managers.length !== 1) return reject('manager', 'unknownName')
    return {
      ok: true,
      value: {
        name: cell('name'),
        category,
        departmentId: departments[0]?.id ?? '',
        location: cell('location'),
        managerId: managers[0]?.id ?? '',
        purchasedAt: toDateText(cell('purchasedAt')),
        memo: cell('memo'),
        status: 'active',
      },
    }
  }

  return (
    <>
      <ExcelDownload name="assets" load={load} />
      {canEdit && options.data !== undefined && (
        <ExcelUpload
          name="assets"
          columns={COLUMNS.map((key) => text(key))}
          toValue={toValue}
          create={(values) => api.create(values)}
          onDone={() => void queryClient.invalidateQueries({ queryKey: ASSET_KEY })}
        />
      )}
    </>
  )
}
