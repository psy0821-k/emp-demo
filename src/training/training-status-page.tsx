import { useQuery } from '@tanstack/react-query'
import { useTrainingText } from './training-text'
import { TRAINING_KEY, useTrainingApi } from './use-training'

/** 필수 교육을 아직 수료하지 않은 직원. 보기 전용 화면 */
export function TrainingStatusPage() {
  const text = useTrainingText()
  const api = useTrainingApi()
  const missing = useQuery({ queryKey: [...TRAINING_KEY, 'missing'], queryFn: ({ signal }) => api.missing(signal) })

  return (
    <section aria-labelledby="training-status-title">
      <h2 id="training-status-title">{text('statusTitle')}</h2>
      {missing.isPending && <p role="status">{text('loading')}</p>}
      {missing.isError && <p role="alert">{text('loadFailed')}</p>}
      {missing.data?.items.length === 0 && <p>{text('noMissing')}</p>}
      {missing.data !== undefined && missing.data.items.length > 0 && (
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
                <td>{row.courseTitles.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
