import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readTokens } from './tokens.mjs';
import {
	highlightFromStyle,
	zedExtensionToml,
	zedThemeFromTokens
} from './zed.mjs';

test('maps token styles to Zed highlight styles', () => {
	assert.deepEqual(highlightFromStyle({}), {});
	assert.deepEqual(highlightFromStyle({ fontStyle: 'italic' }), {
		font_style: 'italic'
	});
	assert.deepEqual(highlightFromStyle({ fontStyle: 'normal' }), {
		font_style: 'normal'
	});
	assert.deepEqual(highlightFromStyle({ fontWeight: 600 }), {
		font_weight: 600
	});
});

test('rounds font weights to the hundreds Zed accepts', () => {
	assert.deepEqual(highlightFromStyle({ fontWeight: 950 }), { font_weight: 900 });
	assert.deepEqual(highlightFromStyle({ fontWeight: 1 }), { font_weight: 100 });
	assert.deepEqual(highlightFromStyle({ fontWeight: 649 }), { font_weight: 600 });
});

test('builds the Grapes tokens into valid Zed colors', () => {
	const tokens = readTokens(new URL('../grapes.tokens.json', import.meta.url));
	const [theme] = zedThemeFromTokens(tokens, { author: 'Someone' }).themes;
	const { accents, players, syntax, ...colors } = theme.style;

	const allColors = [
		...Object.values(colors),
		...accents,
		...Object.values(players[0]),
		...Object.values(syntax)
			.map(({ color }) => color)
			.filter(Boolean)
	];

	for (const color of allColors) {
		assert.match(color, /^#[0-9a-f]{6}([0-9a-f]{2})?$/);
	}

	assert.equal(accents.length, 6);
	assert.deepEqual(syntax.emphasis, { font_style: 'italic' });
	assert.deepEqual(syntax['emphasis.strong'], { font_weight: 700 });
});

test('writes the extension manifest from package.json', () => {
	const toml = zedExtensionToml({
		version: '1.2.0',
		author: 'Ana "A" Lee',
		repository: { url: 'https://github.com/someone/grapes-theme.git' }
	});

	assert.match(toml, /^version = "1\.2\.0"$/m);
	assert.match(toml, /^authors = \["Ana \\"A\\" Lee"\]$/m);
	assert.match(
		toml,
		/^repository = "https:\/\/github\.com\/someone\/grapes-theme"$/m
	);
});

test('asks for a repository URL instead of crashing on the short form', () => {
	assert.throws(
		() =>
			zedExtensionToml({
				version: '1.2.0',
				author: 'Someone',
				repository: 'github:someone/grapes-theme'
			}),
		/needs a repository\.url/
	);
});
