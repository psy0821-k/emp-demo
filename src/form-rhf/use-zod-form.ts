import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import type { BaseSyntheticEvent } from 'react'
import { useForm } from 'react-hook-form'
import type { DefaultValues, FieldValues, Path } from 'react-hook-form'
import type { z } from 'zod'
import { useSubmitState } from '../form/use-submit-state'

interface UseZodFormOptions<TInput extends FieldValues, TOutput> {
  schema: z.ZodType<TOutput, TInput>
  /** 폼의 모든 입력칸을 담는다. 서버 오류를 붙일 입력칸을 찾는 데에도 쓴다 */
  defaultValues: DefaultValues<TInput>
  onSubmit: (values: TOutput) => Promise<void>
}

/** zod 검증, 서버 오류 표시, 중복 제출 방지를 갖춘 React Hook Form */
export function useZodForm<TInput extends FieldValues, TOutput>({
  schema,
  defaultValues,
  onSubmit,
}: UseZodFormOptions<TInput, TOutput>) {
  const form = useForm<TInput, unknown, TOutput>({
    resolver: zodResolver(schema),
    defaultValues,
    // 고치는 중에는 다시 검증하지 않고 아래에서 오류를 지운다. 일반 form과 같은 동작이다
    reValidateMode: 'onSubmit',
  })
  const { formMessage, setFormMessage, runOnce, takeServerError } = useSubmitState(Object.keys(defaultValues))

  // 입력을 시작하면 폼 상단 문구와 고치는 입력칸의 오류를 지운다. 구독은 다시 그리기를 일으키지 않는다
  useEffect(
    () =>
      form.subscribe({
        formState: { values: true },
        callback: ({ name, type }) => {
          if (type !== 'change' || name === undefined) return
          // 지울 문구가 있을 때만 바꿔 입력 중에 다시 그리지 않는다
          if (formMessage !== undefined) setFormMessage(undefined)
          const path = name as Path<TInput>
          if (form.getFieldState(path).error !== undefined) form.clearErrors(path)
        },
      }),
    [form, formMessage, setFormMessage],
  )

  const showServerError = (error: unknown) => {
    takeServerError(error).forEach(([name, message], index) => {
      form.setError(name as Path<TInput>, { message }, { shouldFocus: index === 0 })
    })
  }

  const submit = async (event?: BaseSyntheticEvent) => {
    event?.preventDefault()
    await runOnce(() =>
      form.handleSubmit(async (values) => {
        try {
          await onSubmit(values)
        } catch (error) {
          showServerError(error)
        }
      })(),
    )
  }

  return { form, submit, formMessage, isSubmitting: form.formState.isSubmitting }
}
