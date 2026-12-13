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

const hexFromUnit = (unit, label) => {
	if (!(typeof unit === 'number' && unit >= 0 && unit <= 1)) {
		throw new Error(`${label} ${unit} is not a number from 0 to 1`);
	}

	return Math.round(unit * 255)
		.toString(16)
		.padStart(2, '0');
};

export const hexFromColor = ({ colorSpace, components, alpha = 1, hex }) => {
	if (colorSpace !== 'srgb') {
		throw new Error(`Unsupported color space "${colorSpace}"`);
	}

	if (!(Array.isArray(components) && components.length === 3)) {
		throw new Error('Color components must be a list of 3 numbers');
	}

	const rgb = `#${components.map((unit) => hexFromUnit(unit, 'Color component')).join('')}`;

	// The hex fallback is for readers; components are what gets built.
	if (hex !== undefined && String(hex).toLowerCase() !== rgb) {
		throw new Error(`Hex ${hex} does not match components (${rgb})`);
	}

	return alpha === 1 ? rgb : rgb + hexFromUnit(alpha, 'Alpha');
};

export const withTokenPath = (path, read) => {
	try {
		return read();
	} catch (error) {
		throw new Error(`Token "${path}": ${error.message}`, { cause: error });
	}
};

export const colorAt = (tokens, path) =>
	withTokenPath(path, () =>
		hexFromColor(resolvedValue(tokens, tokenAt(tokens, path).$value))
	);

const styleFromExtension = ({ fontStyle, fontWeight } = {}) => {
	if (![undefined, 'normal', 'italic'].includes(fontStyle)) {
		throw new Error(`Unsupported font style "${fontStyle}", use normal or italic`);
	}

	return {
		...(fontStyle !== undefined && { fontStyle }),
		...(fontWeight !== undefined && {
			fontWeight: fontWeightFromValue(fontWeight)
		})
	};
};

// The style of a role, with its font weight as a number.
export const styleAt = (tokens, path) =>
	withTokenPath(path, () =>
		styleFromExtension(tokenAt(tokens, path).$extensions?.[extensionKey])
	);

// @see https://www.designtokens.org/TR/2025.10/format/#font-weight
const fontWeightsByName = {
	thin: 100,
	hairline: 100,
	'extra-light': 200,
	'ultra-light': 200,
	light: 300,
	normal: 400,
	regular: 400,
	book: 400,
	medium: 500,
	'semi-bold': 600,
	'demi-bold': 600,
	bold: 700,
	'extra-bold': 800,
	'ultra-bold': 800,
	black: 900,
	heavy: 900,
	'extra-black': 950,
	'ultra-black': 950
};

export const fontWeightFromValue = (value) => {
	if (typeof value === 'number' && value >= 1 && value <= 1000) {
		return value;
	}

	if (Object.hasOwn(fontWeightsByName, value)) {
		return fontWeightsByName[value];
	}

	throw new Error(`Unsupported font weight "${value}"`);
};
