import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { AuditLogClientContext } from './context'

export const AuditLogProvider = createClientProvider(AuditLogClientContext, { client: httpClient })
