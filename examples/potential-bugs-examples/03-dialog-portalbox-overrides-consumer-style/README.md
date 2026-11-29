# 03 · `portalBox` (`width:0;height:0`) Appends After Consumer Inline Style & Cannot Be Overridden

## Summary

`packages/ui-kit/src/internal/topLayer.ts:55` defines:

```ts
export const portalBox =
  "position:fixed;inset:0;width:0;height:0;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:visible;background:transparent;color:inherit"
```

`Dialog` (`packages/ui-kit/src/Dialog.ts:1361-1364`, also used by `Drawer`) — along with `PreviewCard` (`1247-1250`) and `NavigationMenu` (`911-915`) — applies `portalBox` via `withStyle(node.elementAttrs.style, portalBox)`, appending `width:0;height:0` **after** any consumer inline `style`.

In browsers, `overflow:visible` lets fixed children outside a `0×0` `<dialog>` remain clickable. On native layout engines rendering the `Html` vocabulary (e.g. iOS UIKit / Taffy via `MasonHost`), `UIView.hitTest(_:with:)` rejects all taps outside a `0×0` view frame even when children render visibly (`clipsToBounds = false`). Because `portalBox` is appended last as an inline style, neither stylesheets nor `.attr("style", "width:100%;height:100%")` can override it, and `topLayer: false` disables modal behavior.

## Observed Result

With `dialog.portal(h.dialog.attr("style", "width:100%;height:100%"))`:

```
style="width:100%;height:100%;position:fixed;inset:0;width:0;height:0;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:visible;background:transparent;color:inherit"
```

Because `width:0;height:0` comes last, the winning `width` and `height` are `"0"` instead of `"100%"`.

## Run

```bash
pnpm repro:test
```
