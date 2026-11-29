import { Renderer, type View } from "@effect/ui"
import { Html, HtmlSubscription } from "@effect/ui/html"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"

export interface VirtualNode {
  readonly kind: "element" | "text"
  readonly tag?: string | undefined
  text: string
  parent: VirtualNode | undefined
  readonly children: Array<VirtualNode>
  readonly attrs: Record<string, string>
  readonly props: Record<string, unknown>
  handlers: Readonly<Record<string, View.Handler<unknown, any>>>
  dispatch: Renderer.Dispatch | undefined
}

export const makeNode = (kind: "element" | "text", tag?: string, text = ""): VirtualNode => ({
  kind,
  tag,
  text,
  parent: undefined,
  children: [],
  attrs: {},
  props: {},
  handlers: {},
  dispatch: undefined
})

/**
 * Minimal non-DOM `Renderer.Host` that renders the `Html` vocabulary onto plain
 * objects (mirroring native hosts such as NativeScript's `MasonHost`).
 */
export const makeNonDomHtmlHost = (options?: {
  readonly runsMounts?: boolean | undefined
}): Renderer.Host<VirtualNode> => ({
  createElement: (tag) => makeNode("element", tag),
  createText: (text) => makeNode("text", undefined, text),
  setText: (node, text) => {
    node.text = text
  },
  setAttr: (node, name, value) => {
    if (value === undefined) delete node.attrs[name]
    else node.attrs[name] = value
  },
  setProp: (node, name, value) => {
    node.props[name] = value
  },
  insertBefore: (parent, node, ref) => {
    if (node.parent) {
      const prev = node.parent.children.indexOf(node)
      if (prev >= 0) node.parent.children.splice(prev, 1)
    }
    node.parent = parent
    const idx = ref ? parent.children.indexOf(ref) : -1
    if (idx >= 0) parent.children.splice(idx, 0, node)
    else parent.children.push(node)
  },
  remove: (node) => {
    if (!node.parent) return
    const idx = node.parent.children.indexOf(node)
    if (idx >= 0) node.parent.children.splice(idx, 1)
    node.parent = undefined
  },
  parentOf: (node) => node.parent,
  nextOf: (node) => {
    if (!node.parent) return undefined
    const idx = node.parent.children.indexOf(node)
    return idx >= 0 ? node.parent.children[idx + 1] : undefined
  },
  setEvents: (node, handlers, dispatch) => {
    node.handlers = handlers
    node.dispatch = dispatch
  },
  elements: [Html.name],
  controlled: new Set(["value", "checked", "selected", "open", "popoverOpen"]),
  runsMounts: options?.runsMounts ?? true
})

const noopRect: Html.Rect = {
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: 0,
  height: 0
}

export const makeNonDomContext = (host: Renderer.Host<VirtualNode>) =>
  Context.make(Renderer.Renderer, { host }).pipe(
    Context.add(Html.Host, {
      focus: () => {},
      blur: () => {},
      scrollIntoView: () => {},
      measure: () => noopRect,
      select: () => {},
      requestSubmit: () => false,
      showPicker: () => false
    }),
    Context.add(HtmlSubscription.AnimationFrames, {
      now: () => 0,
      listen: () => () => {}
    }),
    Context.add(HtmlSubscription.MediaQueries, {
      matches: () => undefined,
      listen: () => () => {}
    }),
    Context.add(HtmlSubscription.GlobalEvents, {
      listen: () => () => {}
    })
  )

export const collectText = (node: VirtualNode): string =>
  node.kind === "text"
    ? node.text
    : node.children.map(collectText).join("")

export const findByTag = (
  node: VirtualNode,
  tag: string
): VirtualNode | undefined => {
  if (node.kind === "element" && node.tag === tag) return node
  for (const child of node.children) {
    const found = findByTag(child, tag)
    if (found) return found
  }
  return undefined
}

export const yieldMicrotasks = Effect.gen(function*() {
  yield* Effect.promise(() => new Promise((r) => setTimeout(r, 20)))
})
