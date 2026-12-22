import { useQueryClient } from '@tanstack/react-query'
import type { QueryParams } from '../../types/api-types'
import { collectPages } from '../../utils/export-pages'
import { ExcelDownload } from '../Excel/excel-download'
import { useExcelText } from '../../locales/excel-text'
import { ExcelUpload } from '../Excel/excel-upload'
import type { RowResult } from '../../utils/parse-sheet'
import { toDateText } from '../../utils/xlsx'
import { EMPLOYEE_FIELDS } from '../../types/employee-field-types'
import { statusTextKey } from './employee-status'
import { useEmployeeText } from '../../locales/employee-text'
import { displayText } from '../../types/employee-types'
import type { EmployeeValues } from '../../types/employee-types'
import { useDepartmentList } from '../../hooks/useDepartmentList'
import { useEmployeeApi } from '../../hooks/useEmployees'
import { EMPLOYEES_KEY } from '../../configs/query-keys'
import { EMPLOYEE_EXPORT_PAGE_SIZE, EXPORT_MAX_ROWS } from '../../configs/limits'

/** 직원 목록의 엑셀 내려받기와 일괄 등록. 내려받기는 지금 조건의 결과를 담는다 */
export function EmployeeExcel({ query, canEdit }: { query: QueryParams; canEdit: boolean }) {
  const text = useEmployeeText()
  const excelText = useExcelText()
  const api = useEmployeeApi()
  const departments = useDepartmentList(canEdit)
  const queryClient = useQueryClient()

  const load = async () => {
    const result = await collectPages((pageQuery) => api.list(pageQuery), query, EXPORT_MAX_ROWS, EMPLOYEE_EXPORT_PAGE_SIZE)
    return {
      headers: [text('employeeNo'), ...EMPLOYEE_FIELDS.map((field) => field.label), text('status')],
      rows: result.items.map((employee) => [
        employee.employeeNo,
        ...EMPLOYEE_FIELDS.map((field) => displayText(employee, field)),
        text(statusTextKey(employee.status)),
      ]),
      isTruncated: result.isTruncated,
    }
  }

  // 부서는 이름으로 받아 id로 바꾼다. 사번은 서버가 정한다
  const toValue = (cells: Record<string, string>): RowResult<EmployeeValues> => {
    const values: EmployeeValues = {}
    for (const field of EMPLOYEE_FIELDS) {
      const cell = (cells[field.label] ?? '').trim()
      if (field.required && cell === '') return { ok: false, message: `${field.label}: ${excelText('required')}` }
      if (field.source === 'departments') {
        const found = (departments.data ?? []).filter((department) => department.active && department.name === cell)
        if (cell !== '' && found.length !== 1) return { ok: false, message: `${field.label}: ${excelText('unknownName')} (${cell})` }
        values[field.key] = found[0]?.id ?? ''
      } else values[field.key] = field.kind === 'date' ? toDateText(cell) : cell
    }
    return { ok: true, value: values }
  }

  return (
    <>
      <ExcelDownload name="employees" load={load} />
      {canEdit && departments.data !== undefined && (
        <ExcelUpload
          name="employees"
          columns={EMPLOYEE_FIELDS.map((field) => field.label)}
          toValue={toValue}
          create={(values) => api.create(values)}
          onDone={() => void queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY })}
        />
      )}
    </>
  )
}
