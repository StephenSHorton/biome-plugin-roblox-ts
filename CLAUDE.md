# CLAUDE.md

## Project Overview

Biome linter plugin for roblox-ts. Port of eslint-plugin-roblox-ts to Biome GritQL plugins.

Requires Biome **2.5.8+** (plugin rewrites, native CST nodes, per-plugin suppressions).

## Architecture

- `biome.json` — recommended plugin list; consumers extend `@rbxts/biome-plugin-roblox-ts/biome`
- `rules/*.grit` — one file per ESLint rule that GritQL can implement
- `tests/fixtures/<rule>/{valid,invalid,invalid.fixed}.ts` — isolated fixtures
- `tests/rules.test.ts` — generates a one-plugin `biome.json` per rule

Plugins are **not** named Biome lint rules. Suppress with `lint/plugin/<fileName>` (no `.grit`).

## Rule conventions

```grit
language js;

`pattern` as $match where {
    register_diagnostic(
        span = $match,
        message = "…",
        fix_kind = "safe"
    ),
    $match => `replacement`
}
```

- Start every file with `language js;`
- Prefer native PascalCase nodes (`JsForInStatement()`, `TsAnyType()`, `JsNullLiteralExpression()`) for declarations and statements. Snippets like `` `enum $name { $body }` `` often do not fire as plugins.
- `if (0)` snippets do not fire; use `if_statement($condition, $consequence)`.
- `$tuple` is a Grit metavariable. Match the identifier with `r"\$tuple"`.
- Do not use `pattern name($x) = …` — Biome’s Grit compiler rejects several of those forms. Inline `or { … }` instead.
- GritQL has no TypeScript types and no symbol table. Do not try to implement enum/namespace merging or `export = let` that way.

## Unimplemented ESLint rules

These need scope, `tsconfig`, or types. They are documented in the README and are **not** shipped as `.grit` files:

- `no-enum-merging`
- `no-namespace-merging`
- `no-export-assignment-let`
- `no-undeclared-scope`

## Testing

```bash
bun test
```

To test a pattern:

```bash
npx @biomejs/biome search 'YourPattern()' ./path.ts
```

Search matching a node does **not** guarantee the same pattern fires as a plugin. Always lint with a one-plugin config.

## Publishing

npm package `@rbxts/biome-plugin-roblox-ts`. `files` includes `rules/` and `biome.json`. Releases are tagged `v*` and handled by `.github/workflows/release.yml`.
