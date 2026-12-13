import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fontStyleFromStyle } from './vscode.mjs';

test('maps token styles to VS Code font styles', () => {
	assert.equal(fontStyleFromStyle({}), undefined);
	assert.equal(fontStyleFromStyle({ fontWeight: 400 }), undefined);
	assert.equal(fontStyleFromStyle({ fontStyle: 'normal' }), 'normal');
	assert.equal(fontStyleFromStyle({ fontStyle: 'italic' }), 'italic');
	assert.equal(fontStyleFromStyle({ fontWeight: 700 }), 'bold');
	assert.equal(fontStyleFromStyle({ fontWeight: 'bold' }), 'bold');
	assert.equal(fontStyleFromStyle({ fontWeight: 600 }), 'bold');
	assert.equal(fontStyleFromStyle({ fontWeight: 500 }), undefined);
	assert.equal(
		fontStyleFromStyle({ fontStyle: 'italic', fontWeight: 700 }),
		'italic bold'
	);
});

test('rejects styles VS Code cannot render', () => {
	assert.throws(
		() => fontStyleFromStyle({ fontStyle: 'oblique' }),
		/Unsupported font style "oblique"/
	);
	assert.throws(
		() => fontStyleFromStyle({ fontWeight: 'boldest' }),
		/Unsupported font weight "boldest"/
	);
});
