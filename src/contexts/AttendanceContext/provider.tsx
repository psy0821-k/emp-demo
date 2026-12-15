import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { AttendanceClientContext } from './context'

export const AttendanceProvider = createClientProvider(AttendanceClientContext, { client: httpClient })
