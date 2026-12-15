import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { ExpenseClientContext } from './context'

export const ExpenseProvider = createClientProvider(ExpenseClientContext, { client: httpClient })
