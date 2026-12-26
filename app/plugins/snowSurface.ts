/** `v-snow-surface="name"` lets snow settle on an element's top edge. */
export default defineNuxtPlugin(nuxtApp => {
  const { addSnowSurface, removeSnowSurface } = useSnowSurfaces()

  nuxtApp.vueApp.directive<HTMLElement, string>('snow-surface', {
    mounted: (element, { value: name }) => addSnowSurface({ name, element }),
    updated: (element, { value, oldValue }) => {
      if (value === oldValue) return
      if (oldValue) removeSnowSurface({ name: oldValue, element })
      addSnowSurface({ name: value, element })
    },
    unmounted: (element, { value: name }) =>
      removeSnowSurface({ name, element })
  })
})
