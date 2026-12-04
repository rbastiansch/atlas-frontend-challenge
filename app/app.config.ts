export default defineAppConfig({
  ui: {
    colors: {
      primary: 'hire-local',
      neutral: 'slate',
    },
    avatar: {
      slots: { fallback: 'font-semibold' },
      variants: { color: { primary: { root: 'bg-avatar-surface' } } },
      defaultVariants: { color: 'primary' },
    },
    button: {
      slots: { base: 'justify-center rounded-lg font-semibold' },
      variants: {
        size: { md: { base: 'min-h-11 gap-2 px-4 py-2 text-base' } },
      },
    },
    card: {
      slots: {
        root: 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm ring-0',
        body: 'contents p-0 sm:p-0',
      },
    },
  },
})
