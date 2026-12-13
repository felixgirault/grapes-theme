import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fontStyleFromStyle } from './vscode.mjs';

test('maps token styles to VS Code font styles', () => {
	assert.equal(fontStyleFromStyle({}), undefined);
	assert.equal(fontStyleFromStyle({ fontStyle: 'italic' }), 'italic');
	assert.equal(fontStyleFromStyle({ fontWeight: 700 }), 'bold');
	assert.equal(fontStyleFromStyle({ fontWeight: 600 }), 'bold');
	assert.equal(
		fontStyleFromStyle({ fontStyle: 'italic', fontWeight: 700 }),
		'italic bold'
	);
});

test('resets inherited styles with an empty font style', () => {
	assert.equal(fontStyleFromStyle({ fontStyle: 'normal' }), '');
	assert.equal(fontStyleFromStyle({ fontWeight: 400 }), '');
	assert.equal(fontStyleFromStyle({ fontWeight: 500 }), '');
});
