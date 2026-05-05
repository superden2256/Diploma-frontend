import axios from 'axios'

let tokenGetter: (() => string | undefined) | undefined

export function setAuthTokenGetter(getter: () => string | undefined) {
  tokenGetter = getter
}

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_GATEWAY_URL ?? 'http://localhost:8080/api/v1',
})

axiosInstance.interceptors.request.use((config) => {
  const token = tokenGetter?.()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
