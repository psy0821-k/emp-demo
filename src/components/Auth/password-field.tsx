import { useState } from 'react'
import { TextField } from '../Form/text-field'
import type { TextFieldProps } from '../Form/text-field'
import { useAuthText } from '../../locales/auth-text'

/** 보기 전환 버튼이 있는 비밀번호 입력칸 */
export function PasswordField(props: Omit<TextFieldProps, 'type' | 'suffix'>) {
  const [isVisible, setIsVisible] = useState(false)
  const text = useAuthText()
  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      suffix={
        <button type="button" aria-pressed={isVisible} onClick={() => setIsVisible(!isVisible)}>
          {text('showPassword')}
        </button>
      }
    />
  )
}
