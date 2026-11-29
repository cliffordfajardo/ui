import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Dialog } from "@effect/ui-kit"
import { Locator, Scene } from "@effect/ui/testing"
import { assert, describe, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

const DialogStyleApp = Html.component({
  name: "Repro03PortalBoxStyle",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    Dialog(h, {
      props: { open: true },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div(
          dialog.portal(
            h.dialog.attr("style", "width:100%;height:100%")
          )?.children(
            dialog.popup(h.div).children(
              dialog.title(h.h2).children("Modal"),
              dialog.close(h.button).children("Tap Me")
            )
          )
        )
    })
})

describe("03 · portalBox inline width:0;height:0 overrides consumer style", () => {
  it.fails(
    "consumer inline width/height on dialog.portal should not be overwritten by trailing width:0;height:0",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const scene = yield* Scene.make(DialogStyleApp, {})
            const style = scene.get(Locator.tag("dialog")).attrs?.style ?? ""

            // Parse inline declarations in order (last declaration wins in CSS & native hosts)
            const decls = new Map(
              style
                .split(";")
                .map((d: string) => d.trim())
                .filter(Boolean)
                .map((d: string) => {
                  const [k, ...rest] = d.split(":")
                  return [k!.trim().toLowerCase(), rest.join(":").trim()] as const
                })
            )

            // Actual today: style is "width:100%;height:100%;position:fixed;inset:0;width:0;height:0;..."
            // so winning width/height are "0", breaking hit-testing on hosts whose hitTest clips to bounds.
            assert.strictEqual(decls.get("width"), "100%")
            assert.strictEqual(decls.get("height"), "100%")
          })
        )
      )
  )
})
