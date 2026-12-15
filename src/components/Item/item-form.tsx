import { useQueryClient } from '@tanstack/react-query'
import { useZodForm } from '../../hooks/useZodForm'
import { CheckboxField } from '../Form/checkbox-field'
import { FormAlert } from '../Form/form-alert'
import { SelectField } from '../Form/select-field'
import { SubmitButton } from '../Form/submit-button'
import { TextField } from '../Form/text-field'
import { ImageField } from './image-field'
import { ITEM_FIELDS } from '../../types/item-field-types'
import type { ItemField, ItemFieldOption } from '../../types/item-field-types'
import { buildItemSchema, initialValues } from '../../utils/item-schema'
import { useItemText } from '../../locales/item-text'
import { readText } from '../../types/item-types'
import type { Item } from '../../types/item-types'
import { useFieldOptions } from '../../hooks/useItemFieldOptions'
import { useImageDraft } from '../../hooks/useImageDraft'
import { useItemApi } from '../../hooks/useItems'
import { ITEMS_KEY } from '../../configs/query-keys'

interface ItemFormProps {
  /** 고칠 품목. 없으면 새 품목이다 */
  item: Item | null
  /** 저장이 끝났을 때. 저장된 품목을 넘기고, 품목은 저장됐지만 이미지만 반영하지 못했으면 imageFailed가 참이다 */
  onSaved: (item: Item, result: { imageFailed: boolean }) => void
  onCancel: () => void
}

/** 고르는 항목의 선택지. 분류, 단위가 이미 폐지됐어도 지금 값은 고를 수 있게 앞에 둔다 */
function withCurrentOption(field: ItemField, item: Item | null, base: readonly ItemFieldOption[]): ItemFieldOption[] {
  if (item === null) return [...base]
  const current = readText(item, field.key)
  if (current === '' || base.some((option) => option.value === current)) return [...base]
  const label = field.displayKey === undefined ? current : readText(item, field.displayKey) || current
  return [{ value: current, label }, ...base]
}

/**
 * 품목 등록, 수정 폼. 입력칸, 검증은 항목 정의(`ITEM_FIELDS`)에서 만든다.
 * 품목 코드는 서버가 정하므로 입력칸이 없고, 고칠 때는 읽기 전용으로만 보인다.
 */
export function ItemForm({ item, onSaved, onCancel }: ItemFormProps) {
  const text = useItemText()
  const api = useItemApi()
  const queryClient = useQueryClient()
  const { optionsOf, hasError } = useFieldOptions(ITEM_FIELDS)
  const image = useImageDraft()
  const { form, submit, formMessage, isSubmitting } = useZodForm({
    schema: buildItemSchema(ITEM_FIELDS, text),
    defaultValues: initialValues(ITEM_FIELDS, item),
    onSubmit: async (values) => {
      const saved = item === null ? await api.create(values) : await api.update(item.id, values)
      // 이미지는 품목 저장이 성공한 다음에만 올리거나 지운다
      const imageResult = await image.apply(saved.id)
      await queryClient.invalidateQueries({ queryKey: ITEMS_KEY })
      onSaved(saved, { imageFailed: imageResult === 'failed' })
    },
  })
  const { errors } = form.formState

  return (
    <form className="emp-form emp-panel" onSubmit={submit} noValidate aria-label={text(item === null ? 'newTitle' : 'editTitle')}>
      <FormAlert message={formMessage} />
      {hasError && <p role="alert">{text('optionsLoadFailed')}</p>}
      {item !== null && (
        <p>
          {text('itemCode')}: {item.itemCode}
        </p>
      )}
      {ITEM_FIELDS.map((field) => {
        const error = errors[field.key]?.message
        if (field.kind === 'checkbox') {
          // 체크 상태는 'true' 또는 'false' 글자로 폼에 담는다
          return (
            <CheckboxField
              key={field.key}
              label={field.label}
              checked={form.watch(field.key) === 'true'}
              onChange={(event) => form.setValue(field.key, event.target.checked ? 'true' : 'false', { shouldDirty: true })}
            />
          )
        }
        if (field.kind === 'select') {
          return (
            <SelectField
              key={field.key}
              label={field.label}
              options={withCurrentOption(field, item, optionsOf(field))}
              placeholder={text('choose')}
              error={error}
              {...form.register(field.key)}
            />
          )
        }
        if (field.kind === 'money') {
          return (
            <TextField
              key={field.key}
              label={field.label}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              error={error}
              {...form.register(field.key)}
            />
          )
        }
        return <TextField key={field.key} label={field.label} type="text" error={error} {...form.register(field.key)} />
      })}
      <ImageField item={item} draft={image} />
      <div className="emp-actions">
        <SubmitButton isPending={isSubmitting}>{text('save')}</SubmitButton>
        <button type="button" onClick={onCancel}>
          {text('cancel')}
        </button>
      </div>
    </form>
  )
}
