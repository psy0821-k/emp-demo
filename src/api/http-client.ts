import { createClient } from './create-client'
import type { Transport } from './create-client'
import type { HttpClient, HttpClientConfig } from '../types/api-types'

const sendWithFetch: Transport = async ({ url, method, headers, body, credentials, signal }) => {
  const response = await fetch(url, {
    method,
    headers,
    signal,
    ...(body !== undefined && { body }),
    ...(credentials !== undefined && { credentials }),
  })
  return {
    status: response.status,
    contentType: response.headers.get('Content-Type') ?? '',
    text: response.status === 204 ? '' : await response.text(),
  }
}

export function createHttpClient(config: HttpClientConfig): HttpClient {
  return createClient(config, sendWithFetch)
}
