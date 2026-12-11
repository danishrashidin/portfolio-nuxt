export function useNotebook() {
  return useAsyncData('notebook', async () => {
    const notebook = await queryCollection('notebook').first()
    if (!notebook) throw createError({ statusCode: 500, statusMessage: 'Notebook is unavailable' })
    return notebook
  })
}
