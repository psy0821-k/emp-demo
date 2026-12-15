import type { Employee } from '../../types/employee-types'
import type { PhotoDraft } from '../../hooks/usePhotoDraft'

interface PhotoFieldProps {
  employee: Employee | null
  draft: PhotoDraft
}

/** 증명사진을 고르지 않은 경우: 폼에 사진 입력칸이 없다 */
export const PhotoField: (props: PhotoFieldProps) => null = () => null
