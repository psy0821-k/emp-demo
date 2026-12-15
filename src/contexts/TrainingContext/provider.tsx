import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { TrainingClientContext } from './context'

export const TrainingProvider = createClientProvider(TrainingClientContext, { client: httpClient })
