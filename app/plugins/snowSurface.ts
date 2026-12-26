/** `v-snow-surface="name"` lets snow settle on an element's top edge. */
export default defineNuxtPlugin(nuxtApp => {
  const { addSnowSurface, removeSnowSurface } = useSnowSurfaces()

  nuxtApp.vueApp.directive<HTMLElement, string>('snow-surface', {
    mounted: (element, { value }) => addSnowSurface(value, element),
    updated: (element, { value, oldValue }) => {
      if (value === oldValue) return
      if (oldValue) removeSnowSurface(oldValue, element)
      addSnowSurface(value, element)
    },
    unmounted: (element, { value }) => removeSnowSurface(value, element)
  })
})
