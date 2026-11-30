---
"@effect/ui": minor
---

Export `Query.makeSignal` and `Query.SettableSignal` as public API with microtask error isolation matching `BrowserHost`, while keeping fail-fast rethrowing signals internal to `TestQuery` and `TestHost`.
