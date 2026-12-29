# HireLocal UI guidelines

## Documentation

Nuxt UI is the component library for HireLocal. Start with its official `llms.txt` index and open the relevant component or theming page before implementing a primitive. Check the props, slots, events, and variants against the version installed in the project. Use the Nuxt index for framework APIs such as routing, auto-imports, and configuration. [Nuxt UI documentation index](https://ui.nuxt.com/llms.txt) · [Nuxt documentation index](https://nuxt.com/llms.txt)

## Components

- Reuse the primitives in [`app/components/common/`](../app/components/common/) in pages and feature components. Nuxt auto-imports them with the `Common` prefix, such as `CommonButton`, `CommonInput`, and `CommonCard`.
- For a new shared primitive that maps directly to a Nuxt UI component, export that component from `#components` as shown in [`Button.vue`](../app/components/common/Button.vue). The direct export preserves the underlying props, HTML attributes, events, scoped slots, and `v-model`.

  ```vue
  <script lang="ts">
  import { UButton } from '#components'

  export default UButton
  </script>
  ```

- When a wrapper adds behavior, consume its own props and forward the remaining attributes and listeners to the Nuxt UI component. Preserve the relevant slots and their slot props. [`Price.vue`](../app/components/common/Price.vue) adds BRL formatting and the per-visit label around `UBadge`.
- Keep page layout in the page and feature components in their feature folder. Catalog filters own the controls and labels. Catalog results own the count, grid, loading, empty and retry states. The shared employee card owns the avatar, name, profession and price. The catalog supplies the profile link through the card’s action slot. [Catalog page](../app/pages/index.vue) · [Catalog results](../app/components/catalog/CatalogResults.vue) · [Employee card](../app/components/employee/EmployeeCard.vue)

## Theme

- Set shared Nuxt UI slot styles, variants, and defaults in [`app/app.config.ts`](../app/app.config.ts). The current theme uses `hire-local` as primary and `slate` as neutral, with shared styles for avatars, buttons, and cards.
- Define semantic color tokens in [`app/assets/css/main.css`](../app/assets/css/main.css). Use `bg-canvas` for the app background, `text-ink` for base text, `text-ink-strong` for emphasis, and `border-divider` for dividers.
- Use Tailwind utilities for local layout and the Nuxt UI `ui` prop when styling a component slot at a specific call site. Keep layout-specific dimensions and grid tracks in scoped CSS when that makes the layout easier to read. [Nuxt UI component theming](https://ui.nuxt.com/docs/getting-started/theme/components)

## Layout and spacing

Use the Tailwind spacing scale and start with the mobile layout. Let the parent set the space between its children with `gap-*`. Use padding for space inside a surface and margins for specific transitions within a section, such as the space between a heading and its description.

| Context | Current pattern |
| --- | --- |
| Page gutters | Center the content and use `px-4 sm:px-6 lg:px-8`. The catalog content is capped at 1280 px. |
| Filter form | Use `gap-1.5` between a label and its control, and `gap-3 sm:gap-4` between fields. Stack filters on mobile and align them side by side from `sm`. |
| Card grids | Use `gap-5` on mobile and `gap-6` on wider screens. The catalog moves from one column to two at `md`, three at `lg`, and four at `2xl`. The profile panels sit side by side from `lg`. |
| Card padding | Start with the shared `p-5` card style. Profile panels use `p-6 sm:p-8`. The catalog card uses extra top padding and `mt-12` before the price to preserve the approved layout. |
| Control height | The catalog input and select and the default-size shared button use `min-h-11` for a 44 px minimum height. |

## Accessibility and review

- Give form controls visible labels connected through `for` and `id`. Use a link for navigation and a button for actions, and retain visible keyboard focus.
- Use semantic headings and landmarks. Follow the [accessibility guidelines](wcag-guidelines.md) for image alternatives, decorative icons, and avatar fallbacks.
- Check affected screens on mobile, tablet, and desktop. Verify readability at 320 px, keyboard interaction, and the accessible names of controls. Use the repository's [development and validation commands](../README.md#local-development-with-docker) for implementation changes.
