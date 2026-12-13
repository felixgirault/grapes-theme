# Debt

- **sRGB only** (`build/tokens.mjs`, `hexFromColor`): the generator throws on any other `colorSpace`. Fine while every palette color is sRGB; add a conversion (e.g. via `culori`) if the palette moves to OKLCH.
- **Tokens file unvalidated** (`grapes.tokens.json`): no official DTCG JSON Schema exists yet, so a misspelled `$value` or `colorSpace` only shows up when a role using it is built. Unused palette entries are never checked.
- **Circular aliases crash vaguely** (`build/tokens.mjs`, `resolvedValue`): `{a}` → `{b}` → `{a}` ends in "Maximum call stack size exceeded" without naming the token. Track visited paths and throw a named error if it ever bites.
- **Zed theme partly unverified** (`build/zed.mjs`): never opened in Zed. Known differences from VS Code: string quotes take the string color (Tree-sitter has no separate capture for them), and member access (`obj.foo`) takes the property color since Zed uses `@property` for both keys and members. `accents` gets the bracket colors on the assumption Zed uses them for rainbow brackets. Terminal ANSI, diagnostics and diff colors are unset and fall back to Zed's defaults, like in VS Code.
