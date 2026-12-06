import { renderSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h, isVNode } from 'vue'
import type { Component, VNode } from 'vue'

export function renderStory<Args extends object>(story: (args?: Partial<Args>) => Component | VNode, args?: Partial<Args>) {
  return renderSuspended(defineComponent({
    setup: () => () => {
      const rendered = story(args)
      return isVNode(rendered) ? rendered : h(rendered)
    },
  }))
}
