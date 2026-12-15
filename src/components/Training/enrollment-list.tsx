import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { Course, EnrollmentAction } from '../../services/training-api'
import { useTrainingText } from '../../locales/training-text'
import { useTrainingApi } from '../../hooks/useTraining'
import { TRAINING_KEY } from '../../configs/query-keys'

interface EnrollmentListProps {
  course: Course
  canEdit: boolean
  disabled: boolean
  onEnroll: (employeeId: string) => void
  onDecide: (enrollmentId: string, action: EnrollmentAction) => void
}

/** 과정 하나의 신청 현황과 수강 신청 */
export function EnrollmentList({ course, canEdit, disabled, onEnroll, onDecide }: EnrollmentListProps) {
  const text = useTrainingText()
  const api = useTrainingApi()
  const options = useQuery({ queryKey: [...TRAINING_KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
  const [employeeId, setEmployeeId] = useState('')
  const isFull = course.takenSeats >= course.capacity

  return (
    <div className="emp-panel">
      <h3>{course.title}</h3>
      <form
        className="emp-field-row"
        onSubmit={(event) => {
          event.preventDefault()
          onEnroll(employeeId)
        }}
      >
        <label>
          {text('employee')}{' '}
          <select value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>
            <option value="">{text('choose')}</option>
            {(options.data?.employees ?? []).map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={disabled || isFull || employeeId === ''}>
          {text('enroll')}
        </button>
      </form>
      {isFull && <p>{text('full')}</p>}
      {options.isError && <p role="alert">{text('loadFailed')}</p>}
      {course.enrollments.length === 0 && <p>{text('noEnrollments')}</p>}
      <ul>
        {course.enrollments.map((enrollment) => (
          <li key={enrollment.id}>
            {enrollment.employeeName}: {text(enrollment.status)}
            {canEdit && enrollment.status === 'pending' && (
              <>
                {' '}
                <button type="button" disabled={disabled || isFull} onClick={() => onDecide(enrollment.id, 'approve')}>
                  {text('approve')}
                </button>{' '}
                <button type="button" disabled={disabled} onClick={() => onDecide(enrollment.id, 'reject')}>
                  {text('reject')}
                </button>
              </>
            )}
            {canEdit && enrollment.status === 'confirmed' && (
              <>
                {' '}
                <button type="button" disabled={disabled} onClick={() => onDecide(enrollment.id, 'complete')}>
                  {text('complete')}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
