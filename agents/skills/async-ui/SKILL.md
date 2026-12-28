---
name: async-ui
description: "Design and implement loading, empty, stale, retry and failure behavior for searches, lists, forms and optimistic updates. Use for UI that depends on asynchronous work."
license: MIT
---

# Async UI

Identify the operation, what counts as success and which data the user can still trust while waiting. Inspect the existing request layer, cache keys and error contract. Use the project’s own pending, cancellation and invalidation mechanisms.

## Separate data from request status

| Situation | Visible result | Recovery |
| --- | --- | --- |
| First read pending | Reserve stable geometry and label the busy region | Allow cancellation where supported |
| Valid empty collection | Explain what belongs here | Offer creation if permitted |
| Filters match nothing | Preserve the query and filters | Offer a clear filters action |
| Same data refreshing | Keep useful rows visible with quiet progress | On failure keep rows and show freshness |
| First read failed | Explain what failed without exposing internals | Retry the same request if appropriate |
| Save rejected | Keep edits and associate errors with fields | Focus the first invalid field when appropriate |

Only implement reachable states. Never show another account’s cached data while switching identity. If a query changes, make the relationship between visible results and the current query explicit.

## Exercise failures in controlled fixtures

- Start search A, start B, resolve B, then reject A. Only B may update rows, errors and loading status. Guard cleanup as well as success. Cancellation alone may arrive too late.
- Submit twice quickly. Ensure only one intended mutation is sent. If the result is unknown after a timeout, reconcile with the server before repeating a non-idempotent action.
- Apply two optimistic changes to different rows, then fail the first. Roll back only the affected change. For edits to the same row, preserve newer intent or refetch authoritative data.

Keep focus stable during refresh. Announce meaningful outcomes once through an appropriate status region. Use mocks or test data for destructive paths. Report the transitions exercised, what remained visible and any server guarantee the implementation relies on.
