export default defineNuxtPlugin({
  enforce: 'pre',
  setup(nuxtApp) {
    if (!document.startViewTransition) return

    const router = useRouter()
    let active: ViewTransition | undefined
    let scrollBeforeSnapshot: (() => void) | undefined

    nuxtApp.hook('page:view-transition:start', transition => {
      active = transition
      scrollBeforeSnapshot = undefined
      const reset = () => {
        if (active !== transition) return
        active = undefined
        scrollBeforeSnapshot = undefined
      }
      transition.updateCallbackDone.then(reset, reset)
    })

    // Nuxt captures before its usual scroll hook; set the destination scroll before that capture.
    nuxtApp.hook('page:finish', () => scrollBeforeSnapshot?.())
    nuxtApp.hook('app:mounted', () => {
      const defaultScroll = router.options.scrollBehavior
      router.options.scrollBehavior = (to, from, savedPosition) => {
        if (!active) return defaultScroll?.(to, from, savedPosition)
        scrollBeforeSnapshot = () => {
          if (savedPosition) window.scrollTo(savedPosition)
          else if (to.hash) document.getElementById(to.hash.slice(1))?.scrollIntoView()
          else window.scrollTo(0, 0)
        }
        return false
      }
    })
  },
})
