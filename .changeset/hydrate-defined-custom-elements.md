---
"@effect/ui": patch
---

Preserve attributes and wrapped children added by custom elements defined before hydration. Attributes the view writes still take its value, but server-only attributes and trailing nodes can remain on or inside defined custom elements.
