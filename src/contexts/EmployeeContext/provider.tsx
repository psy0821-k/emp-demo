import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { EmployeeClientContext } from './context'

export const EmployeeProvider = createClientProvider(EmployeeClientContext, { client: httpClient })
