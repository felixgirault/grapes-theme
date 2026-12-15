import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const buildInputsAndOutputs = [
	'build',
	'themes',
	'zed',
	'grapes.tokens.json',
	'package.json',
	'LICENSE'
];

const copiedRepository = () => {
	const copy = mkdtempSync(join(tmpdir(), 'grapes-'));

	for (const path of buildInputsAndOutputs) {
		cpSync(join(root, path), join(copy, path), { recursive: true });
	}

	return copy;
};

const build = (copy, ...args) =>
	spawnSync(process.execPath, [join(copy, 'build/build.mjs'), ...args], {
		encoding: 'utf8'
	});

test('fails the check on a stale theme until it is rebuilt', (t) => {
	const copy = copiedRepository();
	t.after(() => rmSync(copy, { recursive: true, force: true }));

	const fresh = build(copy, '--check');
	assert.equal(fresh.status, 0, fresh.stderr);

	appendFileSync(join(copy, 'themes/Grapes-color-theme.json'), ' ');
	const stale = build(copy, '--check');
	assert.equal(stale.status, 1);
	assert.match(stale.stderr, /themes\/Grapes-color-theme\.json is out of date/);

	assert.equal(build(copy).status, 0);
	assert.equal(build(copy, '--check').status, 0);
});
