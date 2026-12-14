# @brewlang/highlight

Brewlang syntax highlighting for any web page. The colors come from the brewlang lexer itself, so they match the playground and the site.

## On any site, from GitHub

`cdn/` is committed: jsDelivr serves it straight from the repository. Pin a tag (`@v0.0.1`), never a branch, in production.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/brewlang/brewlang@v0.0.1/packages/highlight/cdn/brew-highlight.css">
<script defer src="https://cdn.jsdelivr.net/gh/brewlang/brewlang@v0.0.1/packages/highlight/cdn/brew-highlight.min.js"></script>

<pre><code class="language-brew">@V60 15g 250g 94°C
grind medium-fine
0:45 150g ~15s spiral
target 3:00</code></pre>
```

The script colors every `code.language-brew`, `code.lang-brew` and `[data-brew]` element once the page is parsed: a Markdown ```` ```brew ```` block already renders as one of these.

Recipes added later, or a script tag with `data-manual`:

```js
BrewHighlight.highlightAll();               // every block not colored yet
BrewHighlight.highlightElement(element);    // one element
BrewHighlight.toHtml("@V60 15g");           // an HTML string
```

As a module:

```html
<script type="module">
  import { highlightAll } from "https://cdn.jsdelivr.net/gh/brewlang/brewlang@v0.0.1/packages/highlight/cdn/brew-highlight.esm.js";
  highlightAll();
</script>
```

## Colors

Each word is a `<span class="brew-tok brew-tok-<role>">`; roles: `brewer`, `amount`, `temp`, `time`, `dur`, `qual`, `grind`, `action`, `kw`, `comment`, `punct`, `fmkey`, `fmval`, `error`.

Light by default, since only the page knows its background. `data-brew-theme="dark"` on the block or an ancestor (`<html>` works) turns the dark colors on; `data-brew-theme="auto"` follows `prefers-color-scheme`. Change any color with its variable:

```css
:root { --brew-tok-amount: teal; --brew-tok-brewer: crimson; }
```

## API

- `spans(source)` → `{ from, to, role }[]`, offsets in the source
- `toHtml(source)` → HTML, every text escaped; no span crosses a line break
- `highlightAll(root?, selector?)`, `highlightElement(element)` — the DOM

## Publishing a version

1. `npm run build` (from the root): updates `cdn/`
2. Commit `cdn/`, then `git tag v0.0.2 && git push --tags`
