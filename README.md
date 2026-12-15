# Grapes

A calm and clutter-free theme for VS Code and Zed, originally based on [DuoTone](https://github.com/simurai/duotone-dark-syntax).

## Examples

### JavaScript/JSX

![](https://raw.githubusercontent.com/felixgirault/grapes-theme/master/examples/javascript.png)

### CSS/Sass

![](https://raw.githubusercontent.com/felixgirault/grapes-theme/master/examples/sass.png)

### PHP

![](https://raw.githubusercontent.com/felixgirault/grapes-theme/master/examples/php.png)

## Zed

Until Grapes is in the Zed extension registry, install it as a dev extension: run `zed: install dev extension` from the command palette, and pick the `zed/` folder of this repository.

## Development

Colors live in `grapes.tokens.json`, in the [Design Tokens](https://www.designtokens.org/TR/2025.10/) format: a raw palette, and roles (`syntax.keyword`, `ui.selection`…) that reference it.
Editor themes are generated from it, never edited by hand:

1. Edit `grapes.tokens.json`, or the role mappings in `build/vscode.mjs` (VS Code window colors and scopes) and `build/zed.mjs` (Zed interface colors and highlight names).
2. Run `npm run build` to regenerate `themes/` (VS Code) and `zed/` (Zed), and commit them with your change: the Zed extension and the VS Code package are both made from these files.
3. Run `npm test`: it also fails when a generated theme is out of date.
