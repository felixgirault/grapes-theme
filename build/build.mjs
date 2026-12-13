// Generates every editor theme from grapes.tokens.json.
// `node build/build.mjs --check` fails instead of writing when a theme is stale.
import { readFileSync, writeFileSync } from 'node:fs';
import { readTokens } from './tokens.mjs';
import { vscodeThemeFromTokens } from './vscode.mjs';

const root = new URL('../', import.meta.url);
const tokens = readTokens(new URL('grapes.tokens.json', root));
const isCheck = process.argv.includes('--check');

const outputs = [
	{
		path: 'themes/Grapes-color-theme.json',
		content: `${JSON.stringify(vscodeThemeFromTokens(tokens), null, '\t')}\n`
	}
];

const isStale = ({ path, content }) => {
	try {
		// Git may check files out with CRLF line endings on Windows.
		const written = readFileSync(new URL(path, root), 'utf8');

		return written.replaceAll('\r\n', '\n') !== content;
	} catch (error) {
		if (error.code === 'ENOENT') {
			return true;
		}

		throw error;
	}
};

const staleOutputs = outputs.filter(isStale);

if (isCheck) {
	for (const { path } of staleOutputs) {
		console.error(`${path} is out of date, run npm run build`);
	}

	process.exitCode = staleOutputs.length > 0 ? 1 : 0;
} else {
	for (const { path, content } of staleOutputs) {
		writeFileSync(new URL(path, root), content);
		console.log(`Wrote ${path}`);
	}
}
