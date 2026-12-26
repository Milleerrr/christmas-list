export type SnowSurface = {
  element: HTMLElement
  /** Pixels of snow above the top edge, one for each column from the left. */
  depths: Float32Array
}

// Plain collections, not refs: the depths change every frame.
const mountedSurfaces = new Map<string, SnowSurface>()
const depthsOfUnmountedSurfaces = new Map<string, Float32Array>()

const addSnowSurface = ({
  name,
  element
}: {
  name: string
  element: HTMLElement
}) => {
  const depths =
    mountedSurfaces.get(name)?.depths ??
    depthsOfUnmountedSurfaces.get(name) ??
    new Float32Array(0)
  mountedSurfaces.set(name, { element, depths })
}

const removeSnowSurface = ({
  name,
  element
}: {
  name: string
  element: HTMLElement
}) => {
  const surface = mountedSurfaces.get(name)
  // A new page can mount the same surface before the old page unmounts it.
  if (surface?.element !== element) return

  depthsOfUnmountedSurfaces.set(name, surface.depths)
  mountedSurfaces.delete(name)
}

const listSnowSurfaces = () => Array.from(mountedSurfaces.values())

const clearSettledSnow = () => {
  depthsOfUnmountedSurfaces.clear()
  for (const surface of mountedSurfaces.values()) {
    surface.depths = new Float32Array(0)
  }
}

export const useSnowSurfaces = () => ({
  addSnowSurface,
  removeSnowSurface,
  listSnowSurfaces,
  clearSettledSnow
})
