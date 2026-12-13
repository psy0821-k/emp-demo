import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { mockStore, unauthorizedReply } from './mock-handler-utils'
import { searchRecords } from './search-logic'
import { searchEntries } from './search-sources'

export const searchHandlers = [
  http.get(`${API_BASE_URL}/search`, async ({ request }) => {
    if (currentUser(await mockStore.load(), Date.now()) === undefined) return unauthorizedReply()
    const items = searchRecords(searchEntries(), new URL(request.url).searchParams.get('q') ?? '')
    return HttpResponse.json({ items, totalCount: items.length })
  }),
]
