import { h } from 'vue'
import type { Preview } from '@storybook-vue/nuxt'
import { pt_br } from '@nuxt/ui/locale'
import { UApp } from '#components'

const preview: Preview = {
  decorators: [
    story => ({
      render: () => h(UApp, { locale: pt_br }, {
        default: () => h('div', { class: 'min-h-screen bg-canvas p-4 text-ink sm:p-6 lg:p-8' }, [h(story())]),
      }),
    }),
  ],
  parameters: {
    layout: 'fullscreen',
    nuxt: {
      runtimeConfig: { public: { posthogKey: '' } },
    },
  },
}

export default preview
