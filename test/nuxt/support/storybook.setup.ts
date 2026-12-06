import { configure } from '@testing-library/vue'
import { beforeAll } from 'vitest'
import { setProjectAnnotations } from '@storybook/vue3'
import preview from '#project/.storybook/preview'

configure({ testIdAttribute: 'data-test-id' })

const annotations = setProjectAnnotations(preview)
beforeAll(annotations.beforeAll)
