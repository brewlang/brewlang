import { toHtml } from "./html.js";

/** The blocks `highlightAll` colors by default: Markdown renderers write ```brew as one of these. */
export const SELECTOR = "code.language-brew, code.lang-brew, pre.language-brew > code, [data-brew]";

/** Colors one element in place: its text becomes the highlighted recipe. */
export function highlightElement(element: Element): void {
  element.innerHTML = toHtml(element.textContent ?? "");
  element.classList.add("brew-code");
  element.setAttribute("data-brew-highlighted", "");
}

/** Colors every recipe block under `root` not colored yet; returns how many it colored. */
export function highlightAll(root: ParentNode = document, selector: string = SELECTOR): number {
  let count = 0;
  for (const element of root.querySelectorAll(selector)) {
    if (element.hasAttribute("data-brew-highlighted")) continue;
    highlightElement(element);
    count++;
  }
  return count;
}
