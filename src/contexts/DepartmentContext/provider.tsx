import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { DepartmentClientContext } from './context'

export const DepartmentProvider = createClientProvider(DepartmentClientContext, { client: httpClient })
