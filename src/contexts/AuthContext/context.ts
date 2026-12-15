import { createContext } from 'react'
import type { AuthSession } from './types'

export const AuthContext = createContext<AuthSession | null>(null)
