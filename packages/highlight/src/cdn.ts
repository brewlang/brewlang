import { SELECTOR, highlightAll, highlightElement } from "./dom.js";
import { spans } from "./spans.js";
import { toHtml } from "./html.js";

// The entry of the <script> bundle: colors the page's recipes once it is parsed, and exposes
// the API as window.BrewHighlight for pages that add recipes later. A script tag with
// data-manual turns the automatic pass off

const api = { spans, toHtml, highlightAll, highlightElement, SELECTOR };
(globalThis as { BrewHighlight?: typeof api }).BrewHighlight = api;

const script = document.currentScript;
if (!script?.hasAttribute("data-manual")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => highlightAll());
  else highlightAll();
}
