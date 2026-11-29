---
"@effect/ui": patch
---

Flush pending `QueryPersistence` writes immediately when `Query.Visibility` transitions from `true` to `false` (including while offline), and serialize all persistence writes through a single writer so concurrent timer, visibility, and `Scope`-close flushes never overwrite newer saves with older in-flight writes.
