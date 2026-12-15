import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { PayrollClientContext } from './context'

export const PayrollProvider = createClientProvider(PayrollClientContext, { client: httpClient })
