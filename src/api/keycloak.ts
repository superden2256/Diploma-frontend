import Keycloak from 'keycloak-js'

export type KeycloakOnLoad = 'check-sso' | 'login-required'

export interface KeycloakEnvConfig {
  url: string
  realm: string
  clientId: string
  onLoad: KeycloakOnLoad
}

let keycloakInstance: Keycloak | null = null

function envWithDefault(name: keyof ImportMetaEnv, fallback: string): string {
  const value = import.meta.env[name]
  if (value) return value
  // Keep dev experience smooth: allow defaults matching the provided stack.
  // You can override these via .env with the same VITE_* variable names.
  console.warn(`[auth] ${String(name)} is not set; using default: ${fallback}`)
  return fallback
}

export function getKeycloakEnvConfig(): KeycloakEnvConfig {
  const onLoadRaw = (import.meta.env.VITE_KEYCLOAK_ON_LOAD ?? 'check-sso') as string
  const onLoad: KeycloakOnLoad = onLoadRaw === 'login-required' ? 'login-required' : 'check-sso'

  return {
    url: envWithDefault('VITE_KEYCLOAK_URL', 'http://localhost:8085'),
    realm: envWithDefault('VITE_KEYCLOAK_REALM', 'auth-realm'),
    clientId: envWithDefault('VITE_KEYCLOAK_CLIENT_ID', 'web-client'),
    onLoad,
  }
}

export function getKeycloak(): Keycloak {
  if (keycloakInstance) return keycloakInstance

  const { url, realm, clientId } = getKeycloakEnvConfig()
  keycloakInstance = new Keycloak({ url, realm, clientId })
  return keycloakInstance
}
