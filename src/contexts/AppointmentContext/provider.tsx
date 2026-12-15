import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { AppointmentClientContext } from './context'

export const AppointmentProvider = createClientProvider(AppointmentClientContext, { client: httpClient })
