import { spans } from "./spans.js";

/// Escape text for HTML: the reader sees the recipe as written
const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** A recipe as HTML: every colored word in a `<span class="brew-tok brew-tok-<role>">`, the rest escaped.
 *  A span never crosses a line break, so the result can be split on '\n' for line numbers. */
export function toHtml(source: string): string {
  let html = "";
  let at = 0;
  for (const span of spans(source)) {
    html += escape(source.slice(at, span.from));
    const open = `<span class="brew-tok brew-tok-${span.role}">`;
    html += source
      .slice(span.from, span.to)
      .split("\n")
      .map((line) => (line ? open + escape(line) + "</span>" : ""))
      .join("\n");
    at = span.to;
  }
  return html + escape(source.slice(at));
}
