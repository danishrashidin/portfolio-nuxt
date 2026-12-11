export function useProfile() {
  return useAsyncData('profile', async () => {
    const profile = await queryCollection('profile').first()
    if (!profile) throw createError({ statusCode: 500, statusMessage: 'Profile is unavailable' })
    return profile
  })
}
