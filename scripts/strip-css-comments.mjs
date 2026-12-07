// Drops comments and indentation from Lit `css` templates in production
// builds, revision 1.
//
// Canonical copy: ~/.claude/skills/ha-lovelace-card/assets/scripts/strip-css-comments.mjs.
// Every card repo carries it byte for byte as scripts/strip-css-comments.mjs,
// with scripts/strip-css-comments.d.mts and src/strip-css-comments.test.ts,
// and Spanish Breakfast's css-strip-check.py compares all three with the
// canonical set. Never edit the copy in a repo; a change goes into the
// canonical copy with the next revision number.
//
// Why: a minifier minifies JavaScript, and the contents of a tagged template
// literal are string data, not JavaScript. Without this plugin every CSS
// comment and every level of indentation ships verbatim to every user:
// 38 KB of a 216 KB bundle in wiener-linien, 24 KB of 122 KB in linz-linien.
// The `comments: { legal: true }` output option is unrelated; it governs JS
// comments, and its job is keeping the build banner.
//
// Wiring, in vite.config.ts (production builds only: off under
// `npm run dev`, where readable output and sourcemaps matter more, and under
// `vp test`, which runs the suites against the source as written):
//
//   import stripCssComments from "./scripts/strip-css-comments.mjs";
//
//   export default defineConfig(({ command, mode }) => {
//     const dev = mode === "development";
//     return {
//       plugins: [command === "build" && !dev && stripCssComments()].filter(Boolean),
//
// .gitignore must not hide the plugin or its types: a `scripts/` line can't
// be undone by a later `!` line, so ignore `scripts/*` and re-include both
// files by name.
//
// Scope and safety
// ----------------
// * Only files under src/ are touched, and only `css` templates inside them.
//   `html` templates are left alone: their comments are HTML comments, and
//   their bodies carry `${}` interpolations this scanner does not model.
// * A template body containing `${` is skipped outright, so the plugin backs
//   off rather than corrupting one.
// * A stray backtick inside a css template terminates the literal early and
//   silently breaks the card at load. `vp check`'s type-check already fails
//   on that, locally and in CI, so scanning to the first unescaped backtick
//   is sound.
// * Whitespace is only ever collapsed at line boundaries: each line is
//   trimmed, empty lines are dropped, and the rest are rejoined with a
//   newline. Nothing inside a line moves, so multi-line values keep the token
//   separation CSS requires, and CSS strings cannot span lines.
// * It runs after Vite's transpile, as a plugin without `enforce` does. The
//   transpiler reprints the source, so running before it would leave the
//   templates re-expanded downstream. The pattern tolerates whitespace
//   before the backtick, in case an emitter reprints the tag as `css \``.

const CSS_TEMPLATE = /\bcss\s*`/g;

/** Body of the template whose opening backtick is at `open`. */
function findBody(code, open) {
  for (let i = open + 1; i < code.length; i += 1) {
    if (code[i] === "\\") {
      i += 1;
      continue;
    }
    if (code[i] === "`") return { body: code.slice(open + 1, i), end: i };
  }
  return null;
}

function compress(body) {
  return body
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .join("\n");
}

export default function stripCssComments({ include = "/src/" } = {}) {
  let saved = 0;
  return {
    name: "strip-css-comments",
    transform(code, id) {
      if (!id.includes(include) || !id.endsWith(".ts")) return null;

      let out = "";
      let cursor = 0;
      let changed = false;
      CSS_TEMPLATE.lastIndex = 0;
      for (let m = CSS_TEMPLATE.exec(code); m; m = CSS_TEMPLATE.exec(code)) {
        const open = m.index + m[0].length - 1;
        const found = findBody(code, open);
        if (!found) break;
        // Interpolations are not modelled; leave such a template untouched.
        const keep = found.body.includes("${");
        const next = keep ? found.body : compress(found.body);
        out += code.slice(cursor, open + 1) + next;
        if (next !== found.body) {
          changed = true;
          saved += found.body.length - next.length;
        }
        cursor = found.end;
        CSS_TEMPLATE.lastIndex = found.end;
      }
      if (!changed) return null;
      return { code: out + code.slice(cursor), map: null };
    },
    buildEnd() {
      if (saved > 0) {
        this.warn(`strip-css-comments: removed ${saved.toLocaleString()} bytes`);
        saved = 0;
      }
    },
  };
}
