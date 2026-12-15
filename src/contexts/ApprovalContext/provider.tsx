import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { ApprovalClientContext } from './context'

export const ApprovalProvider = createClientProvider(ApprovalClientContext, { client: httpClient })
