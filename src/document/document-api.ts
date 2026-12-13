import { z } from 'zod'
import type { HttpClient } from '../api/types'
import { DOCUMENT_PATH, isSafeId } from './document-config'

const versionSchema = z.object({
  version: z.number(),
  fileName: z.string(),
  note: z.string(),
  uploaderName: z.string(),
  uploadedAt: z.string(),
})
const documentSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  latestVersion: z.number(),
  fileName: z.string(),
  updatedAt: z.string(),
  versions: z.array(versionSchema),
})
const listSchema = z.object({ items: z.array(documentSchema), totalCount: z.number() })
// 내려받기 주소는 파일 내용(data:)만 받는다. 다른 주소는 열지 않는다
const fileSchema = z.object({ fileName: z.string(), dataUrl: z.string().startsWith('data:') })

export type DocumentItem = z.infer<typeof documentSchema>

export interface UploadValues {
  fileName: string
  dataUrl: string
  note: string
}

function segment(id: string): string {
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return encodeURIComponent(id)
}

/** 문서함. 파일 내용은 내려받을 때만 가져온다 */
export function createDocumentApi(client: HttpClient) {
  return {
    async list(keyword: string, signal?: AbortSignal) {
      return listSchema.parse(await client.get(DOCUMENT_PATH, { query: keyword === '' ? {} : { q: keyword }, signal }))
    },
    async file(id: string, version: number) {
      return fileSchema.parse(await client.get(`${DOCUMENT_PATH}/${segment(id)}/versions/${Number(version)}`))
    },
    async add(values: UploadValues & { title: string; category: string }) {
      await client.post(DOCUMENT_PATH, values)
    },
    async addVersion(id: string, values: UploadValues) {
      await client.post(`${DOCUMENT_PATH}/${segment(id)}/versions`, values)
    },
    async edit(id: string, values: { title: string; category: string }) {
      await client.put(`${DOCUMENT_PATH}/${segment(id)}`, values)
    },
  }
}
