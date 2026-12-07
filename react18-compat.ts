// Additive ESM twin of react18-compat.cjs for the vinext/Workers build.
//
// Imported first (side-effect only) by pages/_app.tsx and pages/index.tsx so
// it runs before @grapesjs/react@1.0.0 evaluates: that package's bundled
// React-18 runtime reads the legacy
// __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED shape removed in
// React 19 (workerd validation failed with "Cannot read properties of
// undefined (reading 'ReactCurrentOwner')"), and tags elements with
// Symbol.for("react.element") instead of the transitional symbol React 19
// expects. The Next.js build keeps using react18-compat.cjs via NODE_OPTIONS.
import React from "react";

const KEY = "__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED";

try {
  const mod = React as unknown as Record<string, unknown>;
  if (!mod[KEY] || typeof mod[KEY] !== "object") mod[KEY] = {};
  const internals = mod[KEY] as Record<string, unknown> & {
    ReactCurrentOwner?: { current: unknown };
    ReactCurrentDispatcher?: { current: unknown };
    ReactDebugCurrentFrame?: {
      getCurrentStackAddendum: () => string;
      setExtraStackFrame: () => void;
    };
  };
  if (!internals.ReactCurrentOwner) internals.ReactCurrentOwner = { current: null };
  if (!internals.ReactCurrentDispatcher)
    internals.ReactCurrentDispatcher = { current: null };
  if (!internals.ReactDebugCurrentFrame) {
    internals.ReactDebugCurrentFrame = {
      getCurrentStackAddendum: () => "",
      setExtraStackFrame: () => {},
    };
  }
} catch {
  // Frozen/sealed React copies cannot be patched; leave them untouched.
}

const marker = "__vinextReactElementSymbolBridge" as const;
const sym = Symbol as unknown as Record<string, unknown>;
if (!sym[marker]) {
  const nativeFor = Symbol.for;
  const transitional = nativeFor("react.transitional.element");
  try {
    Symbol.for = function vinextSymbolFor(key: string) {
      if (key === "react.element") return transitional;
      return nativeFor.call(Symbol, key);
    } as typeof Symbol.for;
    Object.defineProperty(Symbol, marker, { value: true, configurable: false });
    Object.defineProperty(Symbol.for, "name", { value: "for", configurable: true });
  } catch {
    // Non-writable Symbol.for: leave the renderer unpatched.
  }
}
