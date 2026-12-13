import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	colorAt,
	extensionKey,
	fontWeightFromValue,
	hexFromColor,
	styleAt
} from './tokens.mjs';

const tokens = {
	palette: {
		$type: 'color',
		cyan: {
			$value: { colorSpace: 'srgb', components: [0.549, 0.8392, 0.8471] }
		}
	},
	ui: {
		cursor: { $value: '{palette.cyan}' },
		caret: { $value: '{ui.cursor}' },
		selection: {
			$value: {
				colorSpace: 'srgb',
				components: { $ref: '#/palette/cyan/$value/components' },
				alpha: 0.267
			}
		},
		broken: { $value: '{palette.missing}' }
	},
	syntax: {
		keyword: {
			$value: '{palette.cyan}',
			$extensions: { [extensionKey]: { fontStyle: 'italic' } }
		}
	}
};

test('resolves aliases, including chains', () => {
	assert.equal(colorAt(tokens, 'ui.cursor'), '#8cd6d8');
	assert.equal(colorAt(tokens, 'ui.caret'), '#8cd6d8');
});

test('resolves JSON Pointer references and appends alpha', () => {
	assert.equal(colorAt(tokens, 'ui.selection'), '#8cd6d844');
});

test('throws on unknown tokens and references', () => {
	assert.throws(() => colorAt(tokens, 'ui.missing'), /Unknown token "ui.missing"/);
	assert.throws(() => colorAt(tokens, 'ui.broken'), /Unknown token "palette.missing"/);
});

test('rejects color spaces other than sRGB', () => {
	assert.throws(
		() => hexFromColor({ colorSpace: 'oklch', components: [0.5, 0.1, 200] }),
		/Unsupported color space "oklch"/
	);
});

test('rejects a hex fallback that disagrees with the components', () => {
	const cyan = { colorSpace: 'srgb', components: [0.549, 0.8392, 0.8471] };

	assert.equal(hexFromColor({ ...cyan, hex: '#8CD6D8' }), '#8cd6d8');
	assert.throws(
		() => hexFromColor({ ...cyan, hex: '#a0a0ff' }),
		/Hex #a0a0ff does not match components \(#8cd6d8\)/
	);
});

test('rejects components and alpha outside 0 to 1', () => {
	assert.throws(
		() => hexFromColor({ colorSpace: 'srgb', components: [1.2, 0, 0] }),
		/Color component 1\.2 is not a number from 0 to 1/
	);
	assert.throws(
		() => hexFromColor({ colorSpace: 'srgb', components: ['none', 0, 0] }),
		/Color component none/
	);
	assert.throws(
		() =>
			hexFromColor({ colorSpace: 'srgb', components: [0, 0, 0], alpha: 1.5 }),
		/Alpha 1\.5 is not a number from 0 to 1/
	);
});

test('rejects anything but 3 components', () => {
	assert.throws(
		() => hexFromColor({ colorSpace: 'srgb', components: [1, 0] }),
		/Color components must be a list of 3 numbers/
	);
	assert.throws(
		() => hexFromColor({ colorSpace: 'srgb' }),
		/Color components must be a list of 3 numbers/
	);
});

test('names the token whose color fails', () => {
	const broken = {
		palette: {
			cyan: {
				$value: { colorSpace: 'srgb', components: [0, 0, 0], hex: '#ffffff' }
			}
		}
	};

	assert.throws(
		() => colorAt(broken, 'palette.cyan'),
		/^Error: Token "palette\.cyan": Hex #ffffff does not match/
	);
});

test('reads DTCG font weights, numbers or names', () => {
	assert.equal(fontWeightFromValue(700), 700);
	assert.equal(fontWeightFromValue('semi-bold'), 600);
	assert.equal(fontWeightFromValue('normal'), 400);
	assert.throws(() => fontWeightFromValue('Bold'), /Unsupported font weight "Bold"/);
	assert.throws(() => fontWeightFromValue(1001), /Unsupported font weight "1001"/);
});

test('reads font weights in styles as numbers', () => {
	const styled = {
		syntax: {
			heading: {
				$value: '#ffffff',
				$extensions: { [extensionKey]: { fontWeight: 'semi-bold' } }
			}
		}
	};

	assert.deepEqual(styleAt(styled, 'syntax.heading'), { fontWeight: 600 });
});

test('rejects styles the tokens do not allow, naming the token', () => {
	const styled = (style) => ({
		syntax: { keyword: { $value: '#ffffff', $extensions: { [extensionKey]: style } } }
	});

	assert.throws(
		() => styleAt(styled({ fontStyle: 'oblique' }), 'syntax.keyword'),
		/^Error: Token "syntax\.keyword": Unsupported font style "oblique", use normal or italic/
	);
	assert.throws(
		() => styleAt(styled({ fontWeight: 'boldest' }), 'syntax.keyword'),
		/Unsupported font weight "boldest"/
	);
});

test('reads the style extension, empty when absent', () => {
	assert.deepEqual(styleAt(tokens, 'syntax.keyword'), { fontStyle: 'italic' });
	assert.deepEqual(styleAt(tokens, 'ui.cursor'), {});
});
