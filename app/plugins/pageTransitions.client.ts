export default defineNuxtPlugin({
  enforce: 'pre',
  setup(nuxtApp) {
    if (!document.startViewTransition) return

    const router = useRouter()
    let projectPath: string | undefined
    let active: { transition: ViewTransition; project?: string; scroll?: () => void; capturing: boolean } | undefined
    let marked: NodeListOf<HTMLElement> | undefined

    function markProject(path?: string) {
      marked?.forEach(part => part.style.removeProperty('--project-transition-name'))
      marked = path ? document.querySelector(`[data-project-transition="${CSS.escape(path)}"]`)
        ?.querySelectorAll<HTMLElement>('[data-project-part]') : undefined
      if (!path || !marked) return

      const slug = path.slice('/projects/'.length)
      for (const part of marked) {
        part.style.setProperty('--project-transition-name', `project-${part.dataset.projectPart}-${slug}`)
      }
    }

    // Resolve the pair before Nuxt starts capturing, including history navigation.
    router.beforeResolve((to, from) => {
      const fromWriteUp = from.name === 'projects-slug'
      const listing = fromWriteUp ? to : from
      const writeUp = fromWriteUp ? from : to
      projectPath = writeUp.name === 'projects-slug' && (listing.name === 'index' || listing.name === 'projects')
        ? writeUp.path : undefined
    })

    nuxtApp.hook('page:view-transition:start', transition => {
      active = { transition, project: projectPath, capturing: true }
      const current = active
      markProject(current.project)
      const captured = () => { current.capturing = false }
      transition.updateCallbackDone.then(captured, captured)
      // The incoming elements keep their names while the browser animates their live snapshots.
      const reset = () => {
        if (active?.transition !== transition) return
        active = undefined
        markProject()
      }
      transition.finished.then(reset, reset)
    })

    // Nuxt captures before its usual scroll hook; prepare the destination before that capture.
    nuxtApp.hook('page:finish', () => {
      if (!active?.capturing) return
      markProject(active.project)
      active.scroll?.()
    })
    nuxtApp.hook('app:mounted', () => {
      const defaultScroll = router.options.scrollBehavior
      router.options.scrollBehavior = (to, from, savedPosition) => {
        if (!active?.capturing) return defaultScroll?.(to, from, savedPosition)
        active.scroll = () => {
          if (savedPosition) window.scrollTo(savedPosition)
          else if (to.hash) document.getElementById(to.hash.slice(1))?.scrollIntoView()
          else window.scrollTo(0, 0)
        }
        return false
      }
    })
  },
})
