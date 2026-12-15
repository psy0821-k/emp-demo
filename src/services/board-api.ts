import { z } from 'zod'
import type { HttpClient } from '../types/api-types'
import { BOARD_PATH } from '../configs/board-config'
import { segment } from '../api/safe-id'

const summarySchema = z.object({
  id: z.string(),
  title: z.string(),
  authorName: z.string(),
  createdAt: z.string(),
  pinned: z.boolean(),
  commentCount: z.number(),
})
const listSchema = z.object({ items: z.array(summarySchema), totalCount: z.number() })
const postSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  authorName: z.string(),
  createdAt: z.string(),
  pinned: z.boolean(),
  canEdit: z.boolean(),
  canDelete: z.boolean(),
  canPin: z.boolean(),
  comments: z.array(z.object({ id: z.string(), body: z.string(), authorName: z.string(), createdAt: z.string(), canDelete: z.boolean() })),
})

export interface PostValues {
  title: string
  body: string
}

/** 게시판. 누가 고치고 지울 수 있는지는 서버가 정해 내려 준다 */
export function createBoardApi(client: HttpClient) {
  const one = (id: string) => `${BOARD_PATH}/${segment(id)}`
  return {
    async list(keyword: string, signal?: AbortSignal) {
      return listSchema.parse(await client.get(BOARD_PATH, { query: { keyword }, signal }))
    },
    async detail(id: string, signal?: AbortSignal) {
      return postSchema.parse(await client.get(one(id), { signal }))
    },
    async add(values: PostValues) {
      await client.post(BOARD_PATH, values)
    },
    async edit(id: string, values: PostValues) {
      await client.put(one(id), values)
    },
    async remove(id: string) {
      await client.delete(one(id))
    },
    async pin(id: string, pinned: boolean) {
      await client.post(`${one(id)}/pin`, { pinned })
    },
    async comment(id: string, body: string) {
      await client.post(`${one(id)}/comments`, { body: body.trim() })
    },
    async removeComment(id: string, commentId: string) {
      await client.delete(`${one(id)}/comments/${segment(commentId)}`)
    },
  }
}
