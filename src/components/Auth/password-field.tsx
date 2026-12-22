import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { TextField } from '../Form/text-field'
import type { TextFieldProps } from '../Form/text-field'
import { useAuthText } from '../../locales/auth-text'

/** 입력칸 안쪽 오른쪽에 눈 아이콘 보기 전환 버튼이 있는 비밀번호 입력칸 */
export function PasswordField(props: Omit<TextFieldProps, 'type' | 'suffix' | 'isSuffixInset'>) {
  const [isVisible, setIsVisible] = useState(false)
  const text = useAuthText()
  const Icon = isVisible ? EyeOff : Eye
  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      isSuffixInset
      suffix={
        <button
          type="button"
          className="emp-inset-button"
          aria-pressed={isVisible}
          aria-label={text(isVisible ? 'hidePassword' : 'showPassword')}
          onClick={() => setIsVisible(!isVisible)}
        >
          <Icon aria-hidden="true" size={18} />
        </button>
      }
    />
  )
}
