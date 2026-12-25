export default defineAppConfig({
  ui: {
    colors: {
      primary: 'green',
      neutral: 'zinc'
    },
    table: {
      slots: {
        root: 'rounded-lg border border-default bg-default',
        base: 'w-full table-fixed border-collapse',
        thead: 'bg-elevated/50',
        separator: 'hidden',
        th: 'border-e border-b border-default px-3 py-2 text-xs font-medium text-muted last:border-e-0',
        td: 'border-e border-default px-3 py-2.5 text-default last:border-e-0'
      }
    }
  }
})
