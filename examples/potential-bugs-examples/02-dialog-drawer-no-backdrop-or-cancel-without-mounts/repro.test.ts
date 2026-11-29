import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { HtmlPlay } from "@effect/ui/html/testing"
import { Dialog } from "@effect/ui-kit"
import { Locator, TestHost } from "@effect/ui/testing"
import { assert, describe, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

const Msg = UiSchema.TaggedEnum({
  Opened: {},
  Closed: { reason: Schema.String }
})

const DialogApp = Html.component({
  name: "Repro02DialogDismiss",
  model: Schema.Struct({
    open: Schema.Boolean,
    lastReason: Schema.NullOr(Schema.String)
  }),
  message: Msg
}).make({
  init: () => ({ open: true, lastReason: null }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($, { reason }) => $.evolve({ open: false, lastReason: reason })
  },
  view: (h, model) =>
    h.div(
      h.p(`open=${String(model.open)} reason=${String(model.lastReason)}`),
      Dialog(h, {
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => Msg.Opened(),
          RequestedClose: ({ reason }) => Msg.Closed({ reason }),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div(
            dialog.trigger(h.button).children("Open"),
            dialog.portal(h.dialog)?.children(
              dialog.backdrop(h.div.class("backdrop")),
              dialog.popup(h.div.class("popup")).children(
                dialog.title(h.h2).children("Confirm"),
                dialog.close(h.button).children("Close")
              )
            )
          )
      })
    )
})

describe("02 · Dialog/Drawer backdrop click and <dialog> cancel with runsMounts: false", () => {
  it.fails(
    "clicking dialog.backdrop on TestHost should emit RequestedClose",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const play = yield* HtmlPlay.make(DialogApp, {})
            // Control check: dialog starts open
            assert.strictEqual(play.root.model()?.open, true)

            // Click backdrop — fails because backdropPart has no declarative click handler
            yield* play.click(Locator.attr("class", "backdrop"))

            assert.strictEqual(play.root.model()?.open, false)
          }).pipe(Effect.provide(TestHost.layer()))
        )
      )
  )

  it.fails(
    "dispatching native cancel on <dialog> on TestHost should emit RequestedClose",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const play = yield* HtmlPlay.make(DialogApp, {})
            assert.strictEqual(play.root.model()?.open, true)

            // Dispatch cancel on <dialog> — fails because portalPart has no declarative on("cancel") handler
            yield* play.fire(Locator.tag("dialog"), "cancel", {})

            assert.strictEqual(play.root.model()?.open, false)
          }).pipe(Effect.provide(TestHost.layer()))
        )
      )
  )
})
