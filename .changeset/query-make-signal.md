---
"@effect/ui": minor
---

Export `Query.makeSignal` and `Query.SettableSignal` as public API so custom host layers and tests can construct `Query.Visibility` and `Query.Connectivity` signals without reimplementing signal dispatch.
