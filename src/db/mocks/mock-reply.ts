import { HttpResponse } from 'msw'

/** 오류 응답. 필드별 메시지는 fieldErrors에 담는다 */
export const errorReply = (status: number, message: string, fieldErrors?: Record<string, string>) =>
  HttpResponse.json(fieldErrors === undefined ? { message } : { message, fieldErrors }, { status })
