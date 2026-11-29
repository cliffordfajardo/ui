# Potential `@effect/ui-kit` Bug Reproductions (Non-DOM `Html` Hosts)

Minimal, self-contained Vitest reproductions extracted while porting an `@effect/ui` + `@effect/ui-kit` web app onto a non-DOM `Html` host (`ns-effect-ui`'s `MasonHost`). Every test runs directly against workspace `@effect/ui` and `@effect/ui-kit` with zero native or app dependencies.

## Quick Run

```bash
pnpm repro:test
```

All tests use Vitest's `it.fails(...)` to assert the expected behavior against current `main`. Each test currently fails as expected and will flip when fixed.

## Repro Index

| # | Folder | Summary |
| :- | :--- | :--- |
| 01 | [`01-uikit-mounts-crash-non-dom-host/`](./01-uikit-mounts-crash-non-dom-host/) | `@effect/ui-kit` `onMount` callbacks assume browser DOM nodes (`ownerDocument`, `defaultView`, `getRootNode`, `querySelector`) and crash-unmount the component on non-DOM `Html` hosts with `runsMounts: true` |
| 02 | [`02-dialog-drawer-no-backdrop-or-cancel-without-mounts/`](./02-dialog-drawer-no-backdrop-or-cancel-without-mounts/) | `Dialog` and `Drawer` cannot be dismissed by clicking `backdrop` or dispatching `<dialog>` `cancel` on hosts with `runsMounts: false` (including `TestHost`) |
| 03 | [`03-dialog-portalbox-overrides-consumer-style/`](./03-dialog-portalbox-overrides-consumer-style/) | `portalBox` (`position:fixed;inset:0;width:0;height:0`) is appended after consumer inline styles via `withStyle`, making `width`/`height` impossible to override on non-browser layout engines where `0×0` bounds block hit-testing |
