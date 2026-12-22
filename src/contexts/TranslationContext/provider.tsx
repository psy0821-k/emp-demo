import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { TranslationClientContext } from './context'

export const TranslationProvider = createClientProvider(TranslationClientContext, { client: httpClient })
