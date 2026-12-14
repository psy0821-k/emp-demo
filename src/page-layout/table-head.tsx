import type { ReactNode } from 'react'

interface TableHeadProps<Key extends string> {
  columns: readonly Key[]
  /** 열 이름의 문구 */
  text: (key: Key) => string
  /** 뒤에 덧붙일 열 */
  children?: ReactNode
}

/** 열 이름 한 줄로 된 표 머리글 */
export function TableHead<Key extends string>({ columns, text, children }: TableHeadProps<Key>) {
  return (
    <thead>
      <tr>
        {columns.map((key) => (
          <th key={key} scope="col">
            {text(key)}
          </th>
        ))}
        {children}
      </tr>
    </thead>
  )
}
