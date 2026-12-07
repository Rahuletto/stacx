// Additive compatibility bridge for the original Next.js build only.
//
// vinext requires React 19 (it imports renderToReadableStream), but the
// pinned @grapesjs/react@1.0.0 ships an inlined React-18 JSX runtime which:
//   1. reads React's legacy __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED
//      keys (removed in React 19), and
//   2. tags elements with Symbol.for("react.element") while React 19's
//      renderer only accepts Symbol.for("react.transitional.element").
//
// This file is preloaded through NODE_OPTIONS by next.config.mjs, so it runs
// in the Next parent and every Next build worker. It does not affect the
// vinext/Workers build, which uses React 19 natively.
(function bridgeReact18ForNext() {
  "use strict";

  // (1) Restore the legacy internals shape on the React copies Next loads.
  const KEY = "__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED";
  function patch(mod) {
    try {
      if (!mod[KEY]) mod[KEY] = {};
      const internals = mod[KEY];
      if (!internals.ReactCurrentOwner) internals.ReactCurrentOwner = { current: null };
      if (!internals.ReactCurrentDispatcher) internals.ReactCurrentDispatcher = { current: null };
      if (!internals.ReactDebugCurrentFrame) {
        internals.ReactDebugCurrentFrame = {
          getCurrentStackAddendum: () => "",
          setExtraStackFrame: () => {},
        };
      }
    } catch {
      // Frozen/sealed copies cannot be patched; leave them untouched.
    }
  }
  for (const id of ["react", "next/dist/compiled/react"]) {
    try { patch(require(id)); } catch {}
  }

  // (2) Make React-18-tagged elements recognisable by the React 19 renderer.
  // Symbol.for is a normal writable constructor property; patch it once per
  // process so any later-evaluated bundle asks for the transitional symbol
  // instead. Native symbol registration for all other keys is unchanged.
  const marker = "__vinextReactElementSymbolBridge";
  if (!Symbol[marker]) {
    const nativeFor = Symbol.for;
    const transitional = nativeFor("react.transitional.element");
    try {
      Symbol.for = function vinextSymbolFor(key) {
        if (key === "react.element") return transitional;
        return nativeFor.call(Symbol, key);
      };
      Object.defineProperty(Symbol, marker, { value: true, configurable: false });
      Object.defineProperty(Symbol.for, "name", { value: "for", configurable: true });
    } catch {
      // Non-writable Symbol.for: leave the renderer unpatched.
    }
  }
})();
