import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { MaintenanceClientContext } from './context'

export const MaintenanceProvider = createClientProvider(MaintenanceClientContext, { client: httpClient })
