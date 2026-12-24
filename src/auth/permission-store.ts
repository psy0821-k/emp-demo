import { createContext } from 'react'
import { z } from 'zod'
import { ApiError, TimeoutError } from '../api/api-error'
import type { PageId } from '../configs/permission-pages'
import type { AuthSession } from '../contexts/AuthContext'
import type { CrudAction, PagePermissions, PermissionSubject } from '../types/permission-types'
import type { AuthUser } from '../contexts/AuthContext'
import { DEFAULT_PERMISSION_TIMEOUT_MS } from '../configs/limits'

/**
 * 권한을 확인하지 못한 원인. 어느 경우든 접근은 차단한다.
 * invalid: 응답 형식 오류, failed: 네트워크나 서버 오류 등
 */
export type PermissionErrorKind = 'unauthorized' | 'forbidden' | 'timeout' | 'invalid' | 'failed'

/** 권한 조회 함수의 실패 원인을 구분한다 */
export function toPermissionErrorKind(error: unknown): PermissionErrorKind {
  if (error instanceof TimeoutError) return 'timeout'
  if (!(error instanceof ApiError)) return 'failed'
  if (error.status === 401) return 'unauthorized'
  return error.status === 403 ? 'forbidden' : 'failed'
}

const flagSchema = z.union([z.literal(0), z.literal(1)]).transform((flag) => flag === 1)

const permissionsSchema = z.record(z.string(), z.object({ create: flagSchema, read: flagSchema, update: flagSchema, delete: flagSchema }))

/**
 * 서버의 1, 0 권한을 boolean으로 바꾼다. 변환은 이 한 곳에서만 한다.
 * 권한이 없으면 빈 권한, 형태가 다르거나 0, 1이 아닌 값이 있으면 오류를 던진다.
 */
export function parsePermissions(raw: unknown): PagePermissions {
  return permissionsSchema.parse(raw ?? {})
}

/** 권한 판단. 확인할 수 없으면 항상 false다. 화면 표기용이며 실제 차단은 서버가 한다 */
export function can(subject: PermissionSubject | null, pageId: PageId, action: CrudAction): boolean {
  // 'constructor' 같은 상속 속성을 권한으로 읽지 않는다
  if (subject === null || !Object.hasOwn(subject.permissions, pageId)) return false
  return subject.permissions[pageId]?.[action] === true
}

/** 사용자의 권한을 가져온다. 결과는 서버 응답 형태(1, 0)여야 한다. signal은 요청에 넘겨 취소에 쓴다 */
export type PermissionLoader = (user: AuthUser, request: { signal: AbortSignal }) => unknown

export interface PermissionState {
  status: 'loading' | 'ready' | 'error'
  /** 이 권한의 주인. 로그아웃 상태면 null */
  userId: string | null
  permissions: PagePermissions
  /** status가 error일 때의 원인 */
  error?: PermissionErrorKind | undefined
}

export interface PermissionStore {
  getState: () => PermissionState
  subscribe: (listener: () => void) => () => void
  /** 로그인 사용자를 알린다. 사용자 객체가 새로 오면 권한을 다시 읽는다. 가장 최근 조회가 끝나면 완료된다 */
  setUser: (user: AuthUser | null) => Promise<void>
  retry: () => Promise<void>
}

interface PermissionStoreOptions {
  /** 조회 시간 제한(밀리초) */
  timeoutMs?: number | undefined
}

const SIGNED_OUT: PermissionState = { status: 'ready', userId: null, permissions: {} }

const loadFromUser: PermissionLoader = (user) => user.permissions

/** 조회 함수를 시간 제한 안에서 실행한다. 제한을 넘거나 취소되면 응답을 기다리지 않는다 */
function loadWithDeadline(load: PermissionLoader, user: AuthUser, controller: AbortController, timeoutMs: number): Promise<unknown> {
  const { signal } = controller
  const timer = setTimeout(() => controller.abort(new TimeoutError(undefined)), timeoutMs)
  return new Promise<unknown>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    Promise.resolve(load(user, { signal })).then(resolve, reject)
  }).finally(() => clearTimeout(timer))
}

export function createPermissionStore(
  load: PermissionLoader = loadFromUser,
  { timeoutMs = DEFAULT_PERMISSION_TIMEOUT_MS }: PermissionStoreOptions = {},
): PermissionStore {
  let state = SIGNED_OUT
  let current: AuthUser | null = null
  /** 가장 최근 조회만 반영하기 위한 번호 */
  let latest = 0
  let pending = Promise.resolve()
  let controller: AbortController | undefined
  const listeners = new Set<() => void>()

  const setState = (next: PermissionState) => {
    state = next
    listeners.forEach((listener) => listener())
  }

  const read = async (user: AuthUser, request: AbortController): Promise<PermissionState> => {
    const failed = (error: PermissionErrorKind): PermissionState => ({
      status: 'error',
      userId: user.id,
      permissions: {},
      error,
    })
    let response: unknown
    try {
      response = await loadWithDeadline(load, user, request, timeoutMs)
    } catch (error) {
      return failed(toPermissionErrorKind(error))
    }
    try {
      return { status: 'ready', userId: user.id, permissions: parsePermissions(response) }
    } catch {
      return failed('invalid')
    }
  }

  /** 진행 중인 조회를 버리고 새 번호를 만든다 */
  const supersede = () => {
    controller?.abort()
    controller = undefined
    latest += 1
    return latest
  }

  const run = async (user: AuthUser): Promise<void> => {
    const request = supersede()
    controller = new AbortController()
    // 같은 사용자를 다시 확인하는 동안에는 화면이 깜빡이지 않게 기존 권한을 유지한다
    if (state.userId !== user.id || state.status === 'error') {
      setState({ status: 'loading', userId: user.id, permissions: {} })
    }
    const next = await read(user, controller)
    // 더 새로운 조회에 밀렸으면 그 조회가 끝날 때까지 기다린다
    if (request !== latest) return pending
    setState(next)
  }

  const start = (user: AuthUser) => {
    const started = run(user)
    pending = started
    return started
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    setUser: (user) => {
      if (user === current) return pending
      current = user
      if (user !== null) return start(user)
      supersede()
      pending = Promise.resolve()
      setState(SIGNED_OUT)
      return pending
    },
    retry: () => (current === null ? Promise.resolve() : start(current)),
  }
}

/**
 * 로그인 상태와 권한을 다시 확인한다. 둘 다 끝나면 true, 로그인을 확인하지 못하면 false다.
 * 권한 조회의 실패는 저장소의 상태로 알린다
 */
export async function verifyAccess(
  session: Pick<AuthSession, 'getState' | 'revalidate'>,
  store: Pick<PermissionStore, 'setUser'>,
): Promise<boolean> {
  // 로그아웃한 탭은 서버에 다시 묻지 않는다
  if (session.getState().status !== 'anonymous' && !(await session.revalidate())) return false
  await store.setUser(session.getState().user)
  return true
}

/** 저장소가 아직 사용자 변경을 반영하지 못한 순간에도 이전 사용자의 권한을 보여 주지 않는다 */
export function selectPermissionState(state: PermissionState, user: AuthUser | null): PermissionState {
  if (user === null) return SIGNED_OUT
  if (state.userId !== user.id) return { status: 'loading', userId: user.id, permissions: {} }
  return state
}

export const PermissionContext = createContext<PermissionStore | null>(null)
