import { Renderer, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Dialog, Drawer, ScrollArea, ToastProvider } from "@effect/ui-kit"
import { assert, describe, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"
import {
  collectText,
  findByTag,
  makeNode,
  makeNonDomContext,
  makeNonDomHtmlHost,
  yieldMicrotasks
} from "../_helpers/nonDomHtmlHost.ts"

const ToggleMsg = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {}
})

const DrawerHostApp = Html.component({
  name: "Repro01DrawerApp",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ToggleMsg
}).make({
  init: () => ({ open: false }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    h.div(
      Drawer(h, {
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => ToggleMsg.Opened(),
          RequestedClose: () => ToggleMsg.Closed(),
          Settled: () => undefined,
          Snapped: () => undefined
        },
        view: (drawer) =>
          h.div(
            drawer.trigger(h.button).children("Open Drawer"),
            drawer.portal(h.dialog)?.children(
              drawer.popup(h.div).children(
                drawer.title(h.h2).children("Filters"),
                drawer.close(h.button).children("Done")
              )
            )
          )
      })
    )
})

const DialogHostApp = Html.component({
  name: "Repro01DialogApp",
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
          dialog.trigger(h.button).children("Open Dialog"),
          dialog.portal(h.dialog)?.children(
            dialog.popup(h.div).children(
              dialog.title(h.h2).children("Settings")
            )
          )
        )
    })
})

const ScrollAreaHostApp = Html.component({
  name: "Repro01ScrollAreaApp",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    ScrollArea(h, {
      props: {},
      view: (sa) =>
        sa.root(h.div).children(
          sa.viewport(h.div).children(
            sa.content(h.div).children(h.p("Row 1"), h.p("Row 2"))
          )
        )
    })
})

const ToastHostApp = Html.component({
  name: "Repro01ToastApp",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    ToastProvider(h, {
      props: {},
      view: (toast) =>
        h.div(
          h.p("App content"),
          toast.viewport(h.div)
        )
    })
})

describe("01 · @effect/ui-kit mounts crash on non-DOM Html hosts (runsMounts: true)", () => {
  it.fails(
    "opening Drawer on a non-DOM Html host should not crash TrackDialog or unmount the trigger",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const host = makeNonDomHtmlHost({ runsMounts: true })
            const container = makeNode("element", "root")
            const failures: Array<unknown> = []

            const root = yield* Renderer.mount(DrawerHostApp, {}, container, {
              fallback: (failure, h) => {
                failures.push(failure)
                return h.div("CRASHED")
              }
            }).pipe(Effect.provideContext(makeNonDomContext(host)))

            yield* yieldMicrotasks
            assert.include(collectText(container), "Open Drawer")

            // Open the drawer — mounts TrackDialog, which reads node.ownerDocument.defaultView
            root.send(ToggleMsg.Opened())
            yield* yieldMicrotasks

            // Expected: no mount crash, trigger & drawer content stay mounted.
            // Actual: TrackDialog throws TypeError and Kernel.fail tears down the Drawer subtree.
            assert.strictEqual(failures.length, 0)
            assert.include(collectText(container), "Open Drawer")
            assert.isDefined(findByTag(container, "dialog"))
          })
        )
      )
  )

  it.fails(
    "mounting an open Dialog on a non-DOM Html host should not crash TrackDialog",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const host = makeNonDomHtmlHost({ runsMounts: true })
            const container = makeNode("element", "root")
            const failures: Array<unknown> = []

            yield* Renderer.mount(DialogHostApp, {}, container, {
              fallback: (failure, h) => {
                failures.push(failure)
                return h.div("CRASHED")
              }
            }).pipe(Effect.provideContext(makeNonDomContext(host)))

            yield* yieldMicrotasks

            assert.strictEqual(failures.length, 0)
            assert.include(collectText(container), "Settings")
          })
        )
      )
  )

  it.fails(
    "mounting ScrollArea on a non-DOM Html host should not crash TrackScrollArea",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const host = makeNonDomHtmlHost({ runsMounts: true })
            const container = makeNode("element", "root")
            const failures: Array<unknown> = []

            yield* Renderer.mount(ScrollAreaHostApp, {}, container, {
              fallback: (failure, h) => {
                failures.push(failure)
                return h.div("CRASHED")
              }
            }).pipe(Effect.provideContext(makeNonDomContext(host)))

            yield* yieldMicrotasks

            assert.strictEqual(failures.length, 0)
            assert.include(collectText(container), "Row 1")
          })
        )
      )
  )

  it.fails(
    "mounting ToastProvider on a non-DOM Html host should not crash TrackViewport",
    () =>
      Effect.runPromise(
        Effect.scoped(
          Effect.gen(function*() {
            const host = makeNonDomHtmlHost({ runsMounts: true })
            const container = makeNode("element", "root")
            const failures: Array<unknown> = []

            yield* Renderer.mount(ToastHostApp, {}, container, {
              fallback: (failure, h) => {
                failures.push(failure)
                return h.div("CRASHED")
              }
            }).pipe(Effect.provideContext(makeNonDomContext(host)))

            yield* yieldMicrotasks

            assert.strictEqual(failures.length, 0)
            assert.include(collectText(container), "App content")
          })
        )
      )
  )
})
