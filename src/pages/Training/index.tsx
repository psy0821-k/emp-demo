import { formatDay } from '../../utils/format-region'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { EnrollmentList } from '../../components/Training'
import type { CourseValues } from '../../services/training-api'
import { useTrainingText } from '../../locales/training-text'
import { useTrainingAction, useTrainingApi } from '../../hooks/useTraining'
import { TableHead } from '../../components/TableHead'
import { TRAINING_KEY } from '../../configs/query-keys'

const EMPTY: CourseValues = { title: '', description: '', date: '', capacity: 20, required: false, approval: 'auto' }
const COLUMNS = ['title', 'date', 'seats', 'approval', 'required'] as const

/** 교육 과정 목록과 신청. 신청은 누구나, 과정 등록과 승인, 수료는 canEdit(서버가 권한을 검증한다) */
export function TrainingPage({ canEdit }: { canEdit: boolean }) {
  const text = useTrainingText()
  const api = useTrainingApi()
  const list = useQuery({ queryKey: [...TRAINING_KEY, 'courses'], queryFn: ({ signal }) => api.courses(signal) })
  const action = useTrainingAction()
  const [values, setValues] = useState<CourseValues>(EMPTY)
  const [selectedId, setSelectedId] = useState('')
  const selected = list.data?.items.find((course) => course.id === selectedId)
  const change = (next: Partial<CourseValues>) => setValues((current) => ({ ...current, ...next }))

  return (
    <section aria-labelledby="training-title">
      <PageHeader titleId="training-title" title={text('pageTitle')} />
      {canEdit && (
        <form
          className="emp-toolbar"
          onSubmit={(event) => {
            event.preventDefault()
            action.run(
              () => api.addCourse(values),
              () => setValues(EMPTY),
            )
          }}
        >
          <label>
            {text('title')} <input maxLength={60} value={values.title} onChange={(event) => change({ title: event.target.value })} />
          </label>
          <label className="emp-toolbar-wide">
            {text('description')}
            <textarea
              maxLength={500}
              rows={3}
              placeholder={text('descriptionHint')}
              value={values.description}
              onChange={(event) => change({ description: event.target.value })}
            />
          </label>
          <label>
            {text('date')} <input type="date" value={values.date} onChange={(event) => change({ date: event.target.value })} />
          </label>
          <label>
            {text('capacity')}{' '}
            <input
              type="number"
              min={1}
              max={1000}
              value={values.capacity}
              onChange={(event) => change({ capacity: Number(event.target.value) })}
            />
          </label>
          <label>
            {text('approval')}{' '}
            <select
              value={values.approval}
              onChange={(event) => change({ approval: event.target.value === 'manager' ? 'manager' : 'auto' })}
            >
              <option value="auto">{text('auto')}</option>
              <option value="manager">{text('manager')}</option>
            </select>
          </label>
          <label>
            <input type="checkbox" checked={values.required} onChange={(event) => change({ required: event.target.checked })} />{' '}
            {text('required')}
          </label>
          <button type="submit" disabled={action.isPending || values.title.trim() === '' || values.date === ''}>
            {text('addCourse')}
          </button>
        </form>
      )}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('noCourses')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text}>
              <th scope="col">{text('open')}</th>
            </TableHead>
            <tbody>
              {list.data.items.map((course) => (
                <tr key={course.id}>
                  <td>
                    {course.title}
                    {course.description !== '' && <p className="emp-cell-note">{course.description}</p>}
                  </td>
                  <td>{formatDay(course.date)}</td>
                  <td>
                    <StatusBadge tone={course.takenSeats >= course.capacity ? 'warn' : 'ok'}>
                      {course.takenSeats}/{course.capacity}
                    </StatusBadge>
                  </td>
                  <td>{text(course.approval)}</td>
                  <td>{course.required && <StatusBadge tone="info">{text('required')}</StatusBadge>}</td>
                  <td>
                    <button type="button" aria-pressed={course.id === selectedId} onClick={() => setSelectedId(course.id)}>
                      {text('open')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected !== undefined && (
        <EnrollmentList
          key={selected.id}
          course={selected}
          canEdit={canEdit}
          disabled={action.isPending}
          onEnroll={(employeeId) => action.run(() => api.enroll(selected.id, employeeId))}
          onDecide={(enrollmentId, decision) => action.run(() => api.decide(selected.id, enrollmentId, decision))}
        />
      )}
    </section>
  )
}
