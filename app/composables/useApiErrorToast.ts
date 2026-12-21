/**
 * Toasts a failed API call. A 401 shows nothing here: the api plugin has
 * already replaced the page with the signed-out screen.
 */
export const useApiErrorToast = () => {
  const toast = useToast()

  return ({ title, error }: { title: string; error: unknown }) => {
    if (toApiError(error).status === 401) return

    toast.add({
      title,
      description: apiErrorMessage(error),
      color: 'error',
      duration: 0 // persists in brwoser until it is dismissed
    })
  }
}
