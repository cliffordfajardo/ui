---
"@effect/ui": patch
---

Hydration keeps the attributes and trailing children that a custom element defined before adoption added to the server's HTML, on itself and inside it, so libraries such as `@ui-sdk/web` can be imported before `HtmlHydrate.hydrate`.
