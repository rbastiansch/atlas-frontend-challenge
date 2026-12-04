import { camelize, getCurrentInstance, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

export function usePassedProps<T extends object>(source: MaybeRefOrGetter<T>) {
  const instance = getCurrentInstance()

  return () => {
    // Read the current bindings on each render so an omitted Boolean stays omitted.
    const bindings = new Set(Object.keys(instance?.vnode.props ?? {}).map(camelize))
    const props = toValue(source)
    const passed: Partial<T> = {}

    for (const key in props) {
      const isForwardableProp = bindings.has(key) && props[key] !== undefined
      if (isForwardableProp) {
        passed[key] = props[key]
      }
    }

    return passed
  }
}
