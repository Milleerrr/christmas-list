export default defineNuxtPlugin(nuxtApp => {
  const api = $fetch.create({
    onResponseError({ response }) {
      if (response.status !== 401) return

      void nuxtApp.runWithContext(() =>
        showError({ status: 401, message: 'Your session has ended' })
      )
    }
  })

  return { provide: { api } }
})
