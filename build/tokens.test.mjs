import assert from 'node:assert/strict';
import { test } from 'node:test';
import { colorAt, hexFromColor, styleAt } from './tokens.mjs';

const extensionKey = 'com.github.felixgirault.grapes';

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

test('reads the style extension, empty when absent', () => {
	assert.deepEqual(styleAt(tokens, 'syntax.keyword'), { fontStyle: 'italic' });
	assert.deepEqual(styleAt(tokens, 'ui.cursor'), {});
});
