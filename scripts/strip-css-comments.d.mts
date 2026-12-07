// Canonical copy: ~/.claude/skills/ha-lovelace-card/assets/scripts/strip-css-comments.d.mts.
// Hand-written types for strip-css-comments.mjs, so its test and
// vite.config.ts type-check. Ships byte for byte with the plugin; never edit
// it in a repo.
interface StripCssCommentsPlugin {
  name: string;
  transform(code: string, id: string): { code: string; map: null } | null;
  buildEnd(this: { warn(message: string): void }): void;
}

export default function stripCssComments(options?: { include?: string }): StripCssCommentsPlugin;
