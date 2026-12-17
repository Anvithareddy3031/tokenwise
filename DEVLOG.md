# DEVLOG.md

Technical notes from development. The daily entries are in [BUILD_LOG.md](BUILD_LOG.md). The submission form lists this file and the assignment PDF does not describe it, so it is kept short. Drafted with an AI coding assistant.

## Problems and fixes

| Problem | Cause | Fix |
|---|---|---|
| Hydration mismatch on the first form line | Random id differed between server and client | Fixed id for the first line |
| Share image returned 500 | `next/og` needs `display: flex` when an element has several children | Built the line as a single string |
| Mobile Lighthouse performance not reliably 85 or more | Hydration and layout of the form below the fold | Render the form only when it is about to be used |
| Saving a report returned 500 on a preview deployment | Database tables did not exist yet | Ran `supabase/schema.sql` |

## Tried and reverted

- Suspense boundaries to split hydration: no measurable difference in local Lighthouse runs.

## Open items

- AI intake and report emails have not been run against the real services (no keys yet).
