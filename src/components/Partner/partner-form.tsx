import { useQueryClient } from '@tanstack/react-query'
import { Fragment } from 'react'
import { useZodForm } from '../../hooks/useZodForm'
import { CheckboxField } from '../Form/checkbox-field'
import { FormAlert } from '../Form/form-alert'
import { SubmitButton } from '../Form/submit-button'
import { TextField } from '../Form/text-field'
import { AddressSearchButton } from '../AddressSearchButton'
import { formatBusinessNumber } from '../../utils/business-number'
import { BusinessStatusCheck } from './business-status-check'
import { PARTNER_FIELDS, SUPPLIER_KEY } from '../../types/partner-field-types'
import { buildPartnerSchema, initialValues } from '../../utils/partner-schema'
import { SimilarPartnerNotice } from './similar-partner-notice'
import { usePartnerText } from '../../locales/partner-text'
import type { Partner } from '../../types/partner-types'
import { useSimilarPartners } from '../../hooks/useSimilarPartners'
import { usePartnerApi } from '../../hooks/usePartners'
import { PARTNERS_KEY } from '../../configs/query-keys'

interface PartnerFormProps {
  /** 고칠 거래처. 없으면 새 거래처다 */
  partner: Partner | null
  /** 저장이 끝났을 때. 저장된 거래처를 넘긴다 */
  onSaved: (partner: Partner) => void
  onCancel: () => void
}

/** 같은 이름 경고를 보일 입력칸(상호) */
const NAME_KEY = 'name'
/** 주소 검색 버튼을 붙일 입력칸 */
const ADDRESS_KEY = 'address'
const INPUT_TYPES = { text: 'text', email: 'email', businessNumber: 'text' } as const

/**
 * 거래처 등록, 수정 폼. 입력칸, 검증은 항목 정의(`PARTNER_FIELDS`)에서 만든다.
 * 거래처 코드는 서버가 정하므로 입력칸이 없고, 고칠 때는 읽기 전용으로만 보인다.
 * 매입처와 매출처는 둘 다 체크할 수 있고 하나는 반드시 체크한다.
 */
export function PartnerForm({ partner, onSaved, onCancel }: PartnerFormProps) {
  const text = usePartnerText()
  const api = usePartnerApi()
  const queryClient = useQueryClient()
  const { form, submit, formMessage, isSubmitting } = useZodForm({
    schema: buildPartnerSchema(PARTNER_FIELDS, text),
    defaultValues: initialValues(PARTNER_FIELDS, partner),
    onSubmit: async (values) => {
      const saved = partner === null ? await api.create(values) : await api.update(partner.id, values)
      await queryClient.invalidateQueries({ queryKey: PARTNERS_KEY })
      onSaved(saved)
    },
  })
  const { errors } = form.formState
  const similarPartners = useSimilarPartners(form.watch('name') ?? '', partner?.id)

  return (
    <form className="emp-form emp-panel" onSubmit={submit} noValidate aria-label={text(partner === null ? 'newTitle' : 'editTitle')}>
      <FormAlert message={formMessage} />
      {partner !== null && (
        <p>
          {text('partnerCode')}: {partner.partnerCode}
        </p>
      )}
      {PARTNER_FIELDS.map((field) => {
        const error = errors[field.key]?.message
        if (field.kind === 'checkbox') {
          // 체크 상태는 'true' 또는 'false' 글자로 폼에 담는다
          const checked = form.watch(field.key) === 'true'
          return (
            <CheckboxField
              key={field.key}
              label={field.label}
              error={field.key === SUPPLIER_KEY ? error : undefined}
              checked={checked}
              onChange={(event) =>
                form.setValue(field.key, event.target.checked ? 'true' : 'false', {
                  shouldDirty: true,
                  shouldValidate: form.formState.isSubmitted,
                })
              }
            />
          )
        }
        if (field.kind === 'businessNumber') {
          const number = form.watch(field.key) ?? ''
          return (
            <Fragment key={field.key}>
              <TextField
                label={field.label}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                error={error}
                {...form.register(field.key, { onChange: (event) => form.setValue(field.key, formatBusinessNumber(event.target.value)) })}
              />
              <BusinessStatusCheck key={number} value={number} />
            </Fragment>
          )
        }
        return (
          <Fragment key={field.key}>
            <TextField label={field.label} type={INPUT_TYPES[field.kind]} error={error} {...form.register(field.key)} />
            {field.key === NAME_KEY && <SimilarPartnerNotice partners={similarPartners} />}
            {field.key === ADDRESS_KEY && (
              <AddressSearchButton
                label={text('addressSearch')}
                errorMessage={text('addressSearchFailed')}
                onPick={(address) => form.setValue(field.key, address, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })}
              />
            )}
          </Fragment>
        )
      })}
      <div className="emp-actions">
        <SubmitButton isPending={isSubmitting}>{text('save')}</SubmitButton>
        <button type="button" onClick={onCancel}>
          {text('cancel')}
        </button>
      </div>
    </form>
  )
}
