// Builds cdn/: the files a page loads from GitHub through jsDelivr, the brewlang lexer inlined.
// cdn/ is committed (dist/ is not), so a git tag is enough to serve a version.
import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";

await mkdir("cdn", { recursive: true });
const common = { bundle: true, minify: true, target: "es2020", legalComments: "none" };

await Promise.all([
  // <script src>: colors the page by itself, window.BrewHighlight for the rest
  build({ ...common, entryPoints: ["src/cdn.ts"], format: "iife", outfile: "cdn/brew-highlight.min.js" }),
  // <script type="module">: import { toHtml } from "…/brew-highlight.esm.js"
  build({ ...common, entryPoints: ["src/index.ts"], format: "esm", outfile: "cdn/brew-highlight.esm.js" }),
  copyFile("brew-highlight.css", "cdn/brew-highlight.css"),
]);
