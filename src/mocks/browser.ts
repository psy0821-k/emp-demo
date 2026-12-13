import { setupWorker } from 'msw/browser'
import { observeRequests } from './audit-observer'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)
observeRequests(worker)
