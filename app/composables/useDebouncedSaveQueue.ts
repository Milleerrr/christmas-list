import { debounce } from 'lodash-es'

export function useDebouncedSaveQueue(save: () => Promise<void>) {
  let saveQueue = Promise.resolve()
  let isEditingBox = false
  let hasUnsavedInput = false

  const saveAfterTypingStops = debounce(() => saveNow(), 1000)
  const saveNow = () => {
    saveAfterTypingStops.cancel()
    saveQueue = saveQueue
      .then(() => {
        hasUnsavedInput = false
        return save()
      })
      .then(() => nextTick())
  }

  onBeforeUnmount(() => saveAfterTypingStops.flush())

  return {
    saveSelection: () => {
      hasUnsavedInput = true
      saveNow()
    },
    saveAfterTyping: () => {
      hasUnsavedInput = true
      saveAfterTypingStops()
    },
    startEditing: () => {
      isEditingBox = true
    },
    finishEditing: () => {
      isEditingBox = false
      saveNow()
    },
    discardUnsavedInput: () => {
      saveAfterTypingStops.cancel()
      hasUnsavedInput = false
    },
    isEditing: () => isEditingBox,
    hasUnsavedInput: () => hasUnsavedInput
  }
}
