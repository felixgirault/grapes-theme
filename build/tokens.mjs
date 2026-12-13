import { readFileSync } from 'node:fs';

export const extensionKey = 'com.github.felixgirault.grapes';

export const readTokens = (path) => JSON.parse(readFileSync(path, 'utf8'));

const nodeAtKeys = (tokens, keys) =>
	keys.reduce((node, key) => node?.[key], tokens);

export const tokenAt = (tokens, path) => {
	const token = nodeAtKeys(tokens, path.split('.'));

	if (token?.$value === undefined) {
		throw new Error(`Unknown token "${path}"`);
	}

	return token;
};

// @see https://www.rfc-editor.org/rfc/rfc6901
const valueAtPointer = (tokens, pointer) => {
	const keys = pointer
		.replace(/^#\//, '')
		.split('/')
		.map((key) => key.replaceAll('~1', '/').replaceAll('~0', '~'));

	const value = nodeAtKeys(tokens, keys);

	if (value === undefined) {
		throw new Error(`Unknown reference "${pointer}"`);
	}

	return value;
};

const isAlias = (value) =>
	typeof value === 'string' && value.startsWith('{') && value.endsWith('}');

const resolvedValue = (tokens, value) => {
	if (isAlias(value)) {
		return resolvedValue(tokens, tokenAt(tokens, value.slice(1, -1)).$value);
	}

	if (Array.isArray(value)) {
		return value.map((item) => resolvedValue(tokens, item));
	}

	if (value !== null && typeof value === 'object') {
		if ('$ref' in value) {
			return resolvedValue(tokens, valueAtPointer(tokens, value.$ref));
		}

		return Object.fromEntries(
			Object.entries(value).map(([key, item]) => [
				key,
				resolvedValue(tokens, item)
			])
		);
	}

	return value;
};

const hexFromUnit = (unit) => {
	if (!(typeof unit === 'number' && unit >= 0 && unit <= 1)) {
		throw new Error(`Color component ${unit} is not a number from 0 to 1`);
	}

	return Math.round(unit * 255)
		.toString(16)
		.padStart(2, '0');
};

export const hexFromColor = ({ colorSpace, components, alpha = 1, hex }) => {
	if (colorSpace !== 'srgb') {
		throw new Error(`Unsupported color space "${colorSpace}"`);
	}

	const rgb = `#${components.map(hexFromUnit).join('')}`;

	// The hex fallback is for readers; components are what gets built.
	if (hex !== undefined && hex.toLowerCase() !== rgb) {
		throw new Error(`Hex ${hex} does not match components (${rgb})`);
	}

	return alpha === 1 ? rgb : rgb + hexFromUnit(alpha);
};

export const colorAt = (tokens, path) =>
	hexFromColor(resolvedValue(tokens, tokenAt(tokens, path).$value));

export const styleAt = (tokens, path) =>
	tokenAt(tokens, path).$extensions?.[extensionKey] ?? {};
