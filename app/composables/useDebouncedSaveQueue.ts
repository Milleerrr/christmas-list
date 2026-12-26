import { debounce } from 'lodash-es'

export function useDebouncedSaveQueue(save: () => Promise<void>) {
  let saveQueue = Promise.resolve()
  let isEditingBox = false
  let hasTypingToSave = false

  const saveAfterTypingStops = debounce(() => saveNow(), 1000)
  const saveNow = () => {
    saveAfterTypingStops.cancel()
    saveQueue = saveQueue
      .then(() => {
        hasTypingToSave = false
        return save()
      })
      .then(() => nextTick())
  }

  onBeforeUnmount(() => saveAfterTypingStops.flush())

  return {
    saveNow,
    saveAfterTyping: () => {
      hasTypingToSave = true
      saveAfterTypingStops()
    },
    startEditing: () => {
      isEditingBox = true
    },
    finishEditing: () => {
      isEditingBox = false
      saveNow()
    },
    discardTyping: () => {
      saveAfterTypingStops.cancel()
      hasTypingToSave = false
    },
    isEditing: () => isEditingBox,
    hasUnsavedTyping: () => hasTypingToSave
  }
}
