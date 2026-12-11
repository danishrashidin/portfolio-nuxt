const ownerEmail = /^[\w!#$%&'+/=?^`{|}~-]+(?:\.[\w!#$%&'+/=?^`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i

// Studio accepts all authenticated GitHub users when moderators is blank. Validate the
// runtime bindings before a request reaches Studio; its callback verifies the actual email.
export function hasOwnerOnlyStudioConfig(env: Record<string, unknown>): boolean {
  const clientId = env.NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID
  const clientSecret = env.NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET
  const session = env.NUXT_STUDIO_AUTH_SESSION_SECRET
  const owner = env.NUXT_STUDIO_AUTH_GITHUB_MODERATORS

  return typeof clientId === 'string' && clientId.trim().length > 0
    && typeof clientSecret === 'string' && clientSecret.trim().length > 0
    && typeof session === 'string' && session.trim().length >= 32 && session !== clientSecret && session !== clientId
    && typeof owner === 'string' && owner === owner.trim() && ownerEmail.test(owner)
}
