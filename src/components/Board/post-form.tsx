import { useState } from 'react'
import type { PostValues } from '../../services/board-api'
import { useBoardText } from '../../locales/board-text'

interface PostFormProps {
  heading: string
  initial: PostValues
  disabled: boolean
  onSubmit: (values: PostValues, reset: () => void) => void
}

/** 글쓰기와 수정 */
export function PostForm({ heading, initial, disabled, onSubmit }: PostFormProps) {
  const text = useBoardText()
  const [values, setValues] = useState(initial)
  const change = (next: Partial<PostValues>) => setValues((current) => ({ ...current, ...next }))

  return (
    <form
      className="emp-op-form emp-panel"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(values, () => setValues(initial))
      }}
    >
      <h3>{heading}</h3>
      <p>
        <label>
          {text('title')} <input maxLength={100} value={values.title} onChange={(event) => change({ title: event.target.value })} />
        </label>
      </p>
      <p>
        <label>
          {text('body')}{' '}
          <textarea rows={5} cols={60} maxLength={4000} value={values.body} onChange={(event) => change({ body: event.target.value })} />
        </label>
      </p>
      <button type="submit" disabled={disabled || values.title.trim() === '' || values.body.trim() === ''}>
        {text('save')}
      </button>
    </form>
  )
}
