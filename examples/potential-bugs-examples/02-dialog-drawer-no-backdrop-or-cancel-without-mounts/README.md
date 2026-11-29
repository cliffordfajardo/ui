# 02 · `Dialog` / `Drawer` Cannot Dismiss via `backdrop` Click or `<dialog>` `cancel` When `runsMounts: false`

## Summary

`Dialog` documents support for hosts that don't run mounts (such as `TestHost` or non-DOM hosts with `runsMounts: false`). However, `Dialog` attaches no declarative `.on("click", ...)` handler to `backdropPart` (`packages/ui-kit/src/Dialog.ts:1408-1419`) and no `.on("cancel", ...)` handler to `portalPart` (`packages/ui-kit/src/Dialog.ts:1349-1397`) — outside-press and close-watcher dismissal live exclusively inside the browser-DOM `TrackDialog` mount.

As a result, on `TestHost` (and any host with `runsMounts: false`), clicking `dialog.backdrop` or dispatching `cancel` on `dialog.portal` never emits `RequestedClose`.

## Observed Errors (in `HtmlPlay` on `TestHost`)

- Clicking `dialog.backdrop`: `Error: HtmlPlay.click: nothing handles "click" at [class="backdrop"]`
- Firing `cancel` on `<dialog>`: `Error: HtmlPlay.fire: nothing handles "cancel" at <dialog>`

## Run

```bash
pnpm repro:test
```
