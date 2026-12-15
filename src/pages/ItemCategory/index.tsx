import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useMemo, useState } from 'react'
import { toFormErrors } from '../../components/FormField/form-errors'
import { TreeView } from '../../tree/tree-view'
import { ActiveToggle } from '../../item/active-toggle'
import { CategoryForm } from '../../item/category-form'
import type { CategoryFormValues } from '../../item/category-form'
import { useCategoryMove } from '../../item/category-move'
import { toCategoryTreeItems } from '../../item/category-tree-items'
import { DEFAULT_CATEGORIES_PATH, itemPath } from '../../configs/item-config'
import { useItemConnection } from '../../contexts/ItemContext'
import { useItemText } from '../../locales/item-text'
import { useCategories, useCategoryApi } from '../../hooks/useCategories'
import { ITEMS_KEY } from '../../configs/query-keys'

interface CategoryPageProps {
  /** 등록, 수정, 옮기기, 폐지를 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

type Editor = { mode: 'new'; parentId: string | null } | { mode: 'edit'; id: string }

/**
 * 품목 분류 관리 화면: 분류 트리(대, 중, 소), 선택한 분류의 상세, 등록, 수정, 끌어서 옮기기, 폐지.
 * 불러오지 못하거나 응답 모양이 다르면 트리 없이 오류와 다시 시도만 보인다.
 */
export function CategoryPage({ canEdit = false }: CategoryPageProps) {
  const text = useItemText()
  const api = useCategoryApi()
  const { client, categoriesPath = DEFAULT_CATEGORIES_PATH } = useItemConnection()
  const queryClient = useQueryClient()
  const categories = useCategories()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [message, setMessage] = useState<{ kind: 'status' | 'alert'; body: string } | null>(null)

  const list = useMemo(() => categories.data ?? [], [categories.data])
  const inactiveMark = text('inactiveMark')
  const items = useMemo(() => toCategoryTreeItems(list, inactiveMark), [list, inactiveMark])
  const failed = () => setMessage({ kind: 'alert', body: text('categoryChangeFailed') })
  const drag = useCategoryMove(items, canEdit, failed)

  const save = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      editor?.mode === 'edit' ? api.update(editor.id, { name: values.name }) : api.create({ name: values.name, parentId: values.parentId }),
    onSuccess: async () => {
      setEditor(null)
      setMessage({ kind: 'status', body: text('saved') })
      await queryClient.invalidateQueries({ queryKey: ITEMS_KEY })
    },
  })

  if (categories.isPending) return <p role="status">{text('loading')}</p>
  if (categories.isError) {
    return (
      <div>
        <p role="alert">{text('categoryLoadFailed')}</p>
        <button type="button" onClick={() => void categories.refetch()}>
          {text('retry')}
        </button>
      </div>
    )
  }

  const selected = list.find((category) => category.id === selectedId)
  const editing = editor?.mode === 'edit' ? list.find((category) => category.id === editor.id) : undefined
  const openEditor = (next: Editor | null) => {
    save.reset()
    setMessage(null)
    setEditor(next)
  }

  return (
    <section aria-labelledby="item-category-title">
      <PageHeader titleId="item-category-title" title={text('categoryTitle')}>
        {canEdit && (
          <button type="button" className="emp-button--primary" onClick={() => openEditor({ mode: 'new', parentId: null })}>
            {text('categoryAdd')}
          </button>
        )}
      </PageHeader>
      <div className="emp-split">
        <div className="emp-split-side emp-panel">
          {list.length === 0 ? (
            <p>{text('categoryEmpty')}</p>
          ) : (
            <TreeView
              items={items}
              label={text('categoryTreeLabel')}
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
              {selected.itemCount !== null && (
                <p>
                  {text('itemCountLabel')}: {selected.itemCount}
                </p>
              )}
              <div className="emp-actions">
                {canEdit && selected.active && (
                  <>
                    <button type="button" onClick={() => openEditor({ mode: 'edit', id: selected.id })}>
                      {text('edit')}
                    </button>{' '}
                    <button type="button" onClick={() => openEditor({ mode: 'new', parentId: selected.id })}>
                      {text('categoryAddChild')}
                    </button>{' '}
                  </>
                )}
                <ActiveToggle
                  active={selected.active}
                  send={(active) => client.put<unknown>(itemPath(categoriesPath, selected.id, 'active'), { active })}
                  question="categoryCloseQuestion"
                  canEdit={canEdit}
                  onFailed={failed}
                  subject={selected.name}
                />
              </div>
            </div>
          ) : (
            list.length > 0 && <p className="emp-empty">{text('categorySelectHint')}</p>
          )}

          {canEdit && editor !== null && (editor.mode === 'new' || editing !== undefined) && (
            <CategoryForm
              key={editor.mode === 'edit' ? editor.id : `new-${editor.parentId ?? 'top'}`}
              category={editing ?? null}
              parentId={editor.mode === 'new' ? editor.parentId : null}
              parentChoices={list.filter((category) => category.active)}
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
    </section>
  )
}
