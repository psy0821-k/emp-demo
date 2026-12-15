import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { CertificateClientContext } from './context'

export const CertificateProvider = createClientProvider(CertificateClientContext, { client: httpClient })
