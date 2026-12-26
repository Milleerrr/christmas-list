import { debounce } from 'lodash-es'

export function useDebouncedSaveQueue(save: () => Promise<void>) {
  let saveQueue = Promise.resolve()

  const saveAfterTypingStops = debounce(() => saveNow(), 1000)
  const saveNow = () => {
    saveAfterTypingStops.cancel()
    saveQueue = saveQueue.then(save).then(() => nextTick())
  }
  const cancelPendingSave = () => saveAfterTypingStops.cancel()

  onBeforeUnmount(() => saveAfterTypingStops.flush())

  return { saveAfterTypingStops, saveNow, cancelPendingSave }
}
