import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { toFormErrors } from '../../components/FormField/form-errors'
import { PageHeader } from '../Header'
import { TreeView } from '../../tree/tree-view'
import { DepartmentActiveControl } from '../../department/department-active-control'
import { DepartmentForm } from '../../department/department-form'
import type { DepartmentFormValues } from '../../department/department-form'
import { DepartmentMembers } from '../../department/department-members'
import { useDepartmentMove } from '../../department/department-move'
import { DepartmentOrgChart } from '../../department/department-org-chart'
import { useDepartmentText } from '../../department/department-text'
import { toTreeItems } from '../../department/department-tree-items'
import { useDepartmentApi, useDepartments } from '../../hooks/useDepartments'
import { DEPARTMENTS_KEY } from '../../configs/query-keys'

interface DepartmentPageProps {
  /** 등록, 수정, 옮기기, 폐지를 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

type Editor = { mode: 'new'; parentId: string | null } | { mode: 'edit'; id: string }

/**
 * 부서 관리 화면: 부서 트리, 선택한 부서의 상세, 등록, 수정. 고른 옵션에 따라 끌어서 옮기기, 폐지, 조직도, 소속 직원이 더해진다.
 * 불러오지 못하거나 응답 모양이 다르면 트리 없이 오류와 다시 시도만 보인다.
 */
export function DepartmentPage({ canEdit = false }: DepartmentPageProps) {
  const text = useDepartmentText()
  const api = useDepartmentApi()
  const queryClient = useQueryClient()
  const departments = useDepartments()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [message, setMessage] = useState<{ kind: 'status' | 'alert'; body: string } | null>(null)

  const list = useMemo(() => departments.data ?? [], [departments.data])
  const items = useMemo(() => toTreeItems(list, text('inactiveMark')), [list, text])
  const drag = useDepartmentMove(items, canEdit, () => setMessage({ kind: 'alert', body: text('changeFailed') }))

  const save = useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      editor?.mode === 'edit' ? api.update(editor.id, { name: values.name }) : api.create({ name: values.name, parentId: values.parentId }),
    onSuccess: async () => {
      setEditor(null)
      setMessage({ kind: 'status', body: text('saved') })
      await queryClient.invalidateQueries({ queryKey: DEPARTMENTS_KEY })
    },
  })

  if (departments.isPending) return <p role="status">{text('loading')}</p>
  if (departments.isError) {
    return (
      <div>
        <p role="alert">{text('loadFailed')}</p>
        <button type="button" onClick={() => void departments.refetch()}>
          {text('retry')}
        </button>
      </div>
    )
  }

  const selected = list.find((department) => department.id === selectedId)
  const editing = editor?.mode === 'edit' ? list.find((department) => department.id === editor.id) : undefined
  const openEditor = (next: Editor | null) => {
    save.reset()
    setMessage(null)
    setEditor(next)
  }

  return (
    <section aria-labelledby="department-title">
      <PageHeader titleId="department-title" title={text('manageTitle')}>
        {canEdit && (
          <button type="button" className="emp-button--primary" onClick={() => openEditor({ mode: 'new', parentId: null })}>
            {text('add')}
          </button>
        )}
      </PageHeader>
      <div className="emp-split">
        <div className="emp-split-side emp-panel">
          {list.length === 0 ? (
            <p>{text('empty')}</p>
          ) : (
            <TreeView
              items={items}
              label={text('treeLabel')}
              defaultExpanded="all"
              onActivate={(item) => setSelectedId(item.id)}
              rowProps={drag.rowProps}
              onRowKeyDown={drag.onRowKeyDown}
              description={drag.description}
            />
          )}
        </div>
        <div className="emp-split-body">
          {message !== null && <p role={message.kind}>{message.body}</p>}

          {selected !== undefined ? (
            <div aria-label={selected.name} role="group" className="emp-panel">
              <h3>{selected.name}</h3>
              <p>
                {text('leaderLabel')}: {selected.leader ?? text('noLeader')}
                {selected.memberCount !== null && (
                  <>
                    {' · '}
                    {text('memberCountLabel')}: {selected.memberCount}
                  </>
                )}
              </p>
              <div className="emp-actions">
                {canEdit && selected.active && (
                  <>
                    <button type="button" onClick={() => openEditor({ mode: 'edit', id: selected.id })}>
                      {text('edit')}
                    </button>{' '}
                    <button type="button" onClick={() => openEditor({ mode: 'new', parentId: selected.id })}>
                      {text('addChild')}
                    </button>{' '}
                  </>
                )}
                <DepartmentActiveControl
                  department={selected}
                  canEdit={canEdit}
                  onFailed={() => setMessage({ kind: 'alert', body: text('changeFailed') })}
                />
              </div>
              <DepartmentMembers department={selected} />
            </div>
          ) : (
            list.length > 0 && <p className="emp-empty">{text('selectHint')}</p>
          )}

          {canEdit && editor !== null && (editor.mode === 'new' || editing !== undefined) && (
            <DepartmentForm
              key={editor.mode === 'edit' ? editor.id : `new-${editor.parentId ?? 'top'}`}
              department={editing ?? null}
              parentId={editor.mode === 'new' ? editor.parentId : null}
              parentChoices={list.filter((department) => department.active)}
              isSaving={save.isPending}
              error={
                save.isError ? (toFormErrors(save.error, [] as const, text('requestFailed')).form ?? text('requestFailed')) : undefined
              }
              onSubmit={(values) => save.mutate(values)}
              onCancel={() => openEditor(null)}
            />
          )}
        </div>
      </div>
      <DepartmentOrgChart departments={list} />
    </section>
  )
}
