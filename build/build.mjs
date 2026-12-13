// Generates every editor theme from grapes.tokens.json.
// `node build/build.mjs --check` fails instead of writing when a theme is stale.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { readTokens } from './tokens.mjs';
import { vscodeThemeFromTokens } from './vscode.mjs';
import { zedExtensionToml, zedThemeFromTokens } from './zed.mjs';

const root = new URL('../', import.meta.url);
const tokens = readTokens(new URL('grapes.tokens.json', root));
const isCheck = process.argv.includes('--check');

// Git may check files out with CRLF line endings on Windows.
const readText = (path) =>
	readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');

const packageJson = JSON.parse(readText('package.json'));

const jsonText = (value) => `${JSON.stringify(value, null, '\t')}\n`;

const outputs = [
	{
		path: 'themes/Grapes-color-theme.json',
		content: jsonText(vscodeThemeFromTokens(tokens))
	},
	{
		path: 'zed/themes/grapes.json',
		content: jsonText(zedThemeFromTokens(tokens, packageJson))
	},
	{
		path: 'zed/extension.toml',
		content: zedExtensionToml(packageJson)
	},
	{
		// The Zed registry needs the license inside the extension's folder.
		path: 'zed/LICENSE',
		content: readText('LICENSE')
	}
];

const isStale = ({ path, content }) => {
	try {
		return readText(path) !== content;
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
		mkdirSync(new URL('.', new URL(path, root)), { recursive: true });
		writeFileSync(new URL(path, root), content);
		console.log(`Wrote ${path}`);
	}
}
