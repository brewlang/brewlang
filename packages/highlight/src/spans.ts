import type { Token } from "brewlang";
import { GRIND_SIZES, QUALIFIERS, lex } from "brewlang";

// The brewlang lexer is the only grammar, so the colors never drift from it. Tokens written
// without a space between them ('150g', '~15s', '90-93°C') form one word, colored by its role

/** What a colored word is in a recipe. Each role is a `brew-tok-<role>` class in the HTML. */
export type Role =
  | "brewer"
  | "amount"
  | "temp"
  | "time"
  | "dur"
  | "qual"
  | "action"
  | "kw"
  | "grind"
  | "comment"
  | "punct"
  | "fmkey"
  | "fmval"
  | "error";

/** A colored stretch of a recipe, as offsets in its source. */
export interface Span {
  from: number;
  to: number;
  role: Role;
}

/// The role of a word from its tokens: '150g' is an amount, '90°C' a temperature, '~15s' a duration
function role(word: Token[]): Role | undefined {
  const [first] = word;
  if (!first) return undefined;
  if (word.some((t) => t.kind === "ERROR")) return "error";

  switch (first.kind) {
    case "BREWER":
      return "brewer";
    case "ACTION":
      return "action";
    case "TIME":
      return "time";
    case "TILDE":
      return "dur";
    case "COMMENT":
      return "comment";
    case "PLUS":
    case "NUMBER":
      return word.some((t) => t.kind === "UNIT" && t.text.startsWith("°")) ? "temp" : "amount";
    case "WORD":
      if (first.text === "grind" || first.text === "target") return "kw";
      if ((QUALIFIERS as readonly string[]).includes(first.text)) return "qual";
      if ((GRIND_SIZES as readonly string[]).includes(first.text)) return "grind";
      return undefined;
    default:
      return undefined;
  }
}

/** The colored spans of a recipe, in order; lines and columns of the lexer are 1-based. */
export function spans(source: string): Span[] {
  const starts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === "\n") starts.push(i + 1);
  const offset = (t: Token) => (starts[t.line - 1] ?? source.length) + t.column - 1;

  const result: Span[] = [];
  const add = (from: number, to: number, role: Role) => {
    if (to > from) result.push({ from, to: Math.min(to, source.length), role });
  };
  const tokens = lex(source).tokens.filter((t) => t.text && t.kind !== "NEWLINE" && t.line <= starts.length);
  let i = 0;

  while (i < tokens.length) {
    const first = tokens[i]!;

    // The metadata block: '---' lines, then 'key: value'
    if (first.kind === "FRONTMATTER") {
      let from = offset(first);
      for (const line of first.text.split("\n")) {
        const key = /^([\w-]+)(:)/.exec(line);
        if (/^---\s*$/.test(line)) add(from, from + 3, "punct");
        else if (key) {
          add(from, from + key[1]!.length, "fmkey");
          add(from + key[0].length, from + line.length, "fmval");
        } else if (line.trim()) add(from, from + line.length, "fmval");
        from += line.length + 1;
      }
      i++;
      continue;
    }

    // A word: the tokens that follow each other without a gap, a comment always on its own
    const word = [first];
    let end = offset(first) + first.text.length;
    while (first.kind !== "COMMENT" && i + word.length < tokens.length) {
      const next = tokens[i + word.length]!;
      if (next.kind === "COMMENT" || offset(next) !== end) break;
      word.push(next);
      end += next.text.length;
    }

    const name = role(word);
    if (name) add(offset(first), end, name);
    i += word.length;
  }

  return result;
}
