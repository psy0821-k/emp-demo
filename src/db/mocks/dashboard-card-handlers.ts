import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import { dashboardCards } from './dashboard-card-sources'
import { API_BASE_URL } from './mock-config'
import { mockStore, unauthorizedReply } from './mock-handler-utils'

export const dashboardCardHandlers = [
  http.get(`${API_BASE_URL}/dashboard/cards`, async () => {
    const user = currentUser(await mockStore.load(), Date.now())
    return user === undefined ? unauthorizedReply() : HttpResponse.json({ items: dashboardCards(user.id) })
  }),
]
