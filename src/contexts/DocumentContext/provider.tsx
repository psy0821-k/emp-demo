import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { DocumentClientContext } from './context'

export const DocumentProvider = createClientProvider(DocumentClientContext, { client: httpClient })
