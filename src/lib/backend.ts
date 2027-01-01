/* Read at run time, so that one build works anywhere. */
export const backendUrl = () => process.env.BACKEND_URL ?? 'http://127.0.0.1:4000'

/** Shows the backend that a request comes from this website, and from which visitor. */
export const proxyHeaders = (visitor?: string): Record<string, string> => {
  const secret = process.env.PROXY_SECRET
  return secret ? { 'x-tapp-proxy-secret': secret, ...(visitor && { 'x-tapp-visitor': visitor }) } : {}
}
