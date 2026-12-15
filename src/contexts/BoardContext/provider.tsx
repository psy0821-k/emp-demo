import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { BoardClientContext } from './context'

export const BoardProvider = createClientProvider(BoardClientContext, { client: httpClient })
