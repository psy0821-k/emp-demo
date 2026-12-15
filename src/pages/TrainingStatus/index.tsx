import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useTrainingText } from '../../training/training-text'
import { useTrainingApi } from '../../hooks/useTraining'
import { TRAINING_KEY } from '../../configs/query-keys'

/** 필수 교육을 아직 수료하지 않은 직원. 보기 전용 화면 */
export function TrainingStatusPage() {
  const text = useTrainingText()
  const api = useTrainingApi()
  const missing = useQuery({ queryKey: [...TRAINING_KEY, 'missing'], queryFn: ({ signal }) => api.missing(signal) })

  return (
    <section aria-labelledby="training-status-title">
      <PageHeader titleId="training-status-title" title={text('statusTitle')} />
      {missing.isPending && <p role="status">{text('loading')}</p>}
      {missing.isError && <p role="alert">{text('loadFailed')}</p>}
      {missing.data?.items.length === 0 && <p className="emp-empty">{text('noMissing')}</p>}
      {missing.data !== undefined && missing.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{text('employee')}</th>
                <th scope="col">{text('missingCourses')}</th>
              </tr>
            </thead>
            <tbody>
              {missing.data.items.map((row) => (
                <tr key={row.employeeId}>
                  <td>{row.employeeName}</td>
                  <td>
                    <span className="emp-row-actions">
                      {row.courseTitles.map((title) => (
                        <StatusBadge key={title} tone="warn">
                          {title}
                        </StatusBadge>
                      ))}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
