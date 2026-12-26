# Debounced saving with lodash, not VueUse

Text and **Cost** boxes save a second after typing stops, and straight away on leaving the box. `useDebouncedSaveQueue()` does this with `debounce` from `lodash-es`, which the app already depends on. It runs one save at a time for each box, so an older value can't reach the database after a newer one, and it flushes a waiting save when the box is unmounted. It also tracks whether the box is being edited or has unsaved input, so a refreshed list doesn't overwrite either.

## Considered options

- Save only on leaving the box. Rejected because an edit left in a focused box stays unsaved.
- Debounce without the queue. Rejected because a slow request could land after a newer one and overwrite it.
- `useDebounceFn` from VueUse. Not adopted for now. It has `flush` and `cancel`, but `@vueuse/core` would become a direct dependency for one composable.

## Consequences

The composable flushes on unmount itself. VueUse's `useDebounceFn` (checked in 14.4.0 and 15.1.0) doesn't flush or cancel on unmount either, so switching would not remove that line. The one-at-a-time queue would also stay, because debouncing alone doesn't order requests.

Closing the tab within a second of typing loses that edit.

## Revisit when

- Debouncing is needed in more places than this. Then consider installing VueUse and using its `useDebounceFn` or `watchDebounced` throughout.
