![cover](/cover.png)

# @rbxts/biome-plugin-roblox-ts

A port of [eslint-plugin-roblox-ts](https://github.com/roblox-ts/eslint-plugin-roblox-ts) to [Biome](https://biomejs.dev/) for [roblox-ts](https://roblox-ts.com/) projects.

Rules are written in [GritQL](https://biomejs.dev/linter/plugins/) and loaded as Biome linter plugins. Requires **Biome 2.5.8+**.

## Installation

```bash
npm install --save-dev --save-exact @biomejs/biome @rbxts/biome-plugin-roblox-ts
```

```bash
npx @biomejs/biome init
```

Install the [Biome VS Code extension](https://marketplace.visualstudio.com/items?itemName=biomejs.biome) for IDE diagnostics.

## Configuration

```json
{
  "extends": ["@rbxts/biome-plugin-roblox-ts/biome"]
}
```

That pulls in every rule this package can implement. Plugins are not named Biome lint rules, so you cannot turn one off with `linter.rules.nursery.noNull`.

To disable one plugin, copy the `plugins` list from this package’s `biome.json` and omit the file you do not want.

To suppress a diagnostic:

```ts
// biome-ignore lint/plugin/noNull: interop
const value = null;

// biome-ignore lint/plugin: reason
risky();
```

The plugin name is the `.grit` file name without the extension.

## Parity with eslint-plugin-roblox-ts

ESLint’s plugin has **24 rules**. This package ships **20** of them as GritQL plugins. The remaining four need a symbol table, `tsconfig`, or the filesystem — none of which Biome exposes to plugins.

| ESLint rule | Status | Notes |
|---|---|---|
| `lua-truthiness` | Partial | Literals `0`, `""`, `NaN` (and `!0` / `!""`) in `if`. Not type-aware. |
| `misleading-lua-tuple-checks` | Partial | `if (x as LuaTuple<...>)` only. Not type-aware. |
| `no-any` | Full | Skips `keyof any`. Safe fix to `unknown`. |
| `no-array-pairs` | Partial | `pairs([...] )` / `ipairs([...] )` only. Variables need types. |
| `no-enum-merging` | Unimplemented | Needs scope. Single enums are valid roblox-ts. |
| `no-export-assignment-let` | Unimplemented | Needs to resolve `export = name` to a `let` binding. |
| `no-for-in` | Full | |
| `no-function-expression-name` | Full | |
| `no-get-set` | Full | |
| `no-implicit-self` | Full | `foo:bar()` / `game:GetService()`. |
| `no-invalid-identifier` | Full | Bindings only. Luau keywords, compiler reserved names, `$`. |
| `no-namespace-merging` | Unimplemented | Needs scope and a type-only exception. |
| `no-null` | Full | Value and type `null`. Safe fix to `undefined`. |
| `no-object-math` | Partial | `new Vector3(...) + …` and `Vector3.zero + …`. Not type-aware. |
| `no-post-fix-new` | Partial | `Foo.new()` except a denylist of Roblox APIs (`Instance`, `Color3`, …). |
| `no-preceding-spread-element` | Full | Spread not last in a call / `new`. |
| `no-private-identifier` | Full | |
| `no-undeclared-scope` | Unimplemented | Needs `typeRoots` and the filesystem. |
| `no-unsupported-syntax` | Full | `globalThis`, labels, `.prototype`, regex literals, rest destructure. |
| `no-user-defined-lua-tuple` | Full | `LuaTuple<…>` and `$tuple()`. Skips `declare` signatures. |
| `no-value-typeof` | Full | |
| `prefer-get-players` | Full | Name-based `Players.GetChildren()` → `GetPlayers()`. Safe fix. |
| `prefer-task-library` | Full | `wait` / `delay` / `spawn` → `task.*`. Safe fix. |
| `size-method` | Partial | `.length` / `.size` (not calls). Warns; may false-positive. |

Use [eslint-plugin-roblox-ts](https://github.com/roblox-ts/eslint-plugin-roblox-ts) alongside this plugin if you need the type-aware rules or the four unimplemented ones.

There is still no third-party Rust, WASM, or JS plugin API in Biome. Native analyzer rules have to be merged into Biome itself.

## Testing

```bash
bun test
```

Each rule is linted in isolation against `tests/fixtures/<rule>/{valid,invalid}.ts`. Fixable rules also have `invalid.fixed.ts`.

## License

MIT License — see [LICENSE](LICENSE).

## Related

- [roblox-ts](https://roblox-ts.com/)
- [eslint-plugin-roblox-ts](https://github.com/roblox-ts/eslint-plugin-roblox-ts)
- [Biome linter plugins](https://biomejs.dev/linter/plugins/)
