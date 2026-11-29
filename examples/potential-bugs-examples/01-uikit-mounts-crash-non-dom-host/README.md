# 01 · `@effect/ui-kit` `onMount` Callbacks Crash & Unmount Subtrees on Non-DOM `Html` Hosts

## Summary

`Renderer.Host<Node>` supports custom hosts that render the `Html` vocabulary (`elements: [Html.name]`) with `runsMounts: true`. However, 27 modules in `packages/ui-kit/src/` (`Dialog`, `Drawer`, `ScrollArea`, `Toast`, `Popover`, `Select`, `Tabs`, `Slider`, `VirtualList`, etc.) unconditionally access browser DOM APIs (`node.ownerDocument.defaultView`, `node.getRootNode()`, `node.querySelector(...)`, `compareDocumentPosition(...)`) inside `Mount.make` / `Mount.makeStream` callbacks without guarding for non-DOM nodes.

When mounted on a non-DOM `Html` host with `runsMounts: true`, those mounts throw a `TypeError`, and `mountRun.ts` calls `Kernel.fail(inst, "mount", failure, ...)`, tearing down the entire component subtree (including trigger buttons and children).

## Observed Errors

- `Drawer` / `Dialog`: `TypeError: Cannot read properties of undefined (reading 'defaultView')` at `packages/ui-kit/src/Dialog.ts:602:38`
- `ScrollArea`: `TypeError: Cannot read properties of undefined (reading 'defaultView')` at `packages/ui-kit/src/ScrollArea.ts:434:49`
- `ToastProvider`: `TypeError: node.getRootNode is not a function` at `packages/ui-kit/src/Toast.ts:478:27`

## Run

```bash
pnpm repro:test
```
