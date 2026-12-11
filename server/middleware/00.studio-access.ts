import { hasOwnerOnlyStudioConfig } from '../utils/studio-access'

export default defineEventHandler((event) => {
  if (import.meta.dev) return
  const path = getRequestURL(event).pathname
  if (!/^\/(?:_studio(?:\/|$)|__nuxt_studio(?:\/|$)|sw\.js\/?$)/i.test(path)) return

  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const env = event.context.cloudflare?.env
  if (env && hasOwnerOnlyStudioConfig(env)) {
    // Validate the config the OAuth handler actually consumes as well. Neither a
    // missing override nor Studio’s derived session-key fallback should open Studio.
    const auth = useRuntimeConfig(event).studio?.auth
    if (auth?.github && auth.github.moderators === env.NUXT_STUDIO_AUTH_GITHUB_MODERATORS
      && auth.github.clientId === env.NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID
      && auth.github.clientSecret === env.NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET
      && auth.sessionSecret === env.NUXT_STUDIO_AUTH_SESSION_SECRET) {
      // Only GitHub has an owner allowlist for this deployment.
      if (!/^\/__nuxt_studio\/auth\/(google|gitlab|sso)\/?$/i.test(path)) return
    }
  }
  setResponseStatus(event, 503)
  return 'Studio unavailable'
})
