# Potential `@effect/ui-kit` Bug Reproductions (Non-DOM `Html` Hosts)

Minimal, self-contained Vitest reproductions extracted while porting an `@effect/ui` + `@effect/ui-kit` web app onto a non-DOM `Html` host (`ns-effect-ui`'s `MasonHost`). Every test runs directly against workspace `@effect/ui` and `@effect/ui-kit` with zero native or app dependencies.

## Quick Run

```bash
pnpm repro:test
```

All tests use Vitest's `it.fails(...)` to assert the expected behavior against current `main`. Each test currently fails as expected and will flip when fixed.

## Repro Index

| # | Folder | Issue | Summary |
| :- | :--- | :--- | :--- |
| 01 | [`01-uikit-mounts-crash-non-dom-host/`](./01-uikit-mounts-crash-non-dom-host/) | [Effect-TS/effect#11058](https://github.com/Effect-TS/effect/issues/11058) | `@effect/ui-kit` `onMount` callbacks assume browser DOM nodes (`ownerDocument`, `defaultView`, `getRootNode`, `querySelector`) and crash-unmount the component on non-DOM `Html` hosts with `runsMounts: true` |
| 02 | [`02-dialog-drawer-no-backdrop-or-cancel-without-mounts/`](./02-dialog-drawer-no-backdrop-or-cancel-without-mounts/) | [Effect-TS/effect#11059](https://github.com/Effect-TS/effect/issues/11059) | `Dialog` and `Drawer` cannot be dismissed by clicking `backdrop` or dispatching `<dialog>` `cancel` on hosts with `runsMounts: false` (including `TestHost`) |
| 03 | [`03-dialog-portalbox-overrides-consumer-style/`](./03-dialog-portalbox-overrides-consumer-style/) | [Effect-TS/effect#11060](https://github.com/Effect-TS/effect/issues/11060) | `portalBox` (`position:fixed;inset:0;width:0;height:0`) is appended after consumer inline styles via `withStyle`, making `width`/`height` impossible to override on non-browser layout engines where `0×0` bounds block hit-testing |
