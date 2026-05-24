/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type Keycloak from 'keycloak-js'
import { getKeycloak, getKeycloakEnvConfig } from '../api/keycloak'
import { setAuthTokenGetter } from '../api/axiosInstance'

const keycloak = getKeycloak()
const keycloakEnv = getKeycloakEnvConfig()

export interface User {
  name: string
  email?: string
  roles: string[]
}

export interface AuthState {
  isAuthenticated: boolean
  user: User | null
  token: string | null
}

export interface AuthContextValue extends AuthState {
  login: () => Promise<void>
  logout: () => Promise<void>
  hasRole: (role: string) => boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values)).filter(Boolean)
}

function getRolesFromTokenParsed(tokenParsed: unknown, clientId: string): string[] {
  if (!tokenParsed || typeof tokenParsed !== 'object') return []

  const parsed = tokenParsed as {
    realm_access?: { roles?: string[] }
    resource_access?: Record<string, { roles?: string[] }>
  }

  const realmRoles = parsed.realm_access?.roles ?? []
  const clientRoles = parsed.resource_access?.[clientId]?.roles ?? []
  return uniqueStrings([...realmRoles, ...clientRoles])
}

function buildUserFromTokenParsed(tokenParsed: unknown, clientId: string): User | null {
  if (!tokenParsed || typeof tokenParsed !== 'object') return null

  const parsed = tokenParsed as {
    name?: string
    preferred_username?: string
    email?: string
    given_name?: string
    family_name?: string
  }

  const name =
    parsed.name ??
    parsed.preferred_username ??
    [parsed.given_name, parsed.family_name].filter(Boolean).join(' ') ??
    ''

  return {
    name: name || 'User',
    email: parsed.email,
    roles: getRolesFromTokenParsed(tokenParsed, clientId),
  }
}

async function safeUpdateToken(keycloak: Keycloak): Promise<void> {
  try {
    await keycloak.updateToken(60)
  } catch {
    // If refresh fails, Keycloak typically requires re-auth.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { clientId, onLoad } = keycloakEnv
  const [isReady, setIsReady] = useState(false)
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null,
  })

  const tokenRef = useRef<string | null>(null)
  useEffect(() => {
    tokenRef.current = state.token
  }, [state.token])

  useEffect(() => {
    setAuthTokenGetter(() => tokenRef.current ?? undefined)
  }, [])

  useEffect(() => {
    let cancelled = false

    const syncStateFromKeycloak = () => {
      const token = keycloak.token ?? null
      const isAuthenticated = Boolean(keycloak.authenticated)
      const user = token ? buildUserFromTokenParsed(keycloak.tokenParsed, clientId) : null

      if (!cancelled) {
        setState({ isAuthenticated, user, token })
      }
    }

    keycloak.onAuthSuccess = syncStateFromKeycloak
    keycloak.onAuthRefreshSuccess = syncStateFromKeycloak
    keycloak.onAuthLogout = syncStateFromKeycloak
    keycloak.onTokenExpired = () => {
      void safeUpdateToken(keycloak).then(syncStateFromKeycloak)
    }

    ;(async () => {
      try {
        await keycloak.init({
          onLoad,
          pkceMethod: 'S256',
          checkLoginIframe: false,
        })
      } finally {
        syncStateFromKeycloak()
        if (!cancelled) setIsReady(true)
      }
    })()

    const interval = window.setInterval(() => {
      void safeUpdateToken(keycloak).then(syncStateFromKeycloak)
    }, 30_000)

    return () => {
      cancelled = true
      window.clearInterval(interval)
      keycloak.onAuthSuccess = undefined
      keycloak.onAuthRefreshSuccess = undefined
      keycloak.onAuthLogout = undefined
      keycloak.onTokenExpired = undefined
    }
  }, [clientId, onLoad])

  const value = useMemo<AuthContextValue>(() => {
    return {
      ...state,
      login: async () => {
        await keycloak.login()
      },
      logout: async () => {
        await keycloak.logout()
      },
      hasRole: (role: string) => Boolean(state.user?.roles.includes(role)),
    }
  }, [state])

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-sm text-slate-600">Initializing session…</div>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
