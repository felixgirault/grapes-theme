import { emphasisStyles } from './emphasis.mjs';
import {
	colorAt,
	fontWeightFromValue,
	styleAt,
	withTokenPath
} from './tokens.mjs';

const workbenchRoles = {
	'editor.background': 'ui.background',
	'editor.foreground': 'ui.foreground',
	'editor.selectionBackground': 'ui.selection',
	'editor.selectionHighlightBackground': 'ui.selection-match',
	'editor.lineHighlightBackground': 'ui.line-highlight',
	'editorRuler.foreground': 'ui.guide',
	'editorCursor.foreground': 'ui.cursor',
	'editorWhitespace.foreground': 'ui.guide',
	'editorBracketHighlight.foreground1': 'bracket.level-1',
	'editorBracketHighlight.foreground2': 'bracket.level-2',
	'editorBracketHighlight.foreground3': 'bracket.level-3',
	'editorBracketHighlight.foreground4': 'bracket.level-4',
	'editorBracketHighlight.foreground5': 'bracket.level-5',
	'editorBracketHighlight.foreground6': 'bracket.level-6',
	'panel.background': 'ui.background',
	'panel.border': 'ui.border',
	'sideBar.background': 'ui.background',
	'sideBar.foreground': 'ui.foreground-muted'
};

const semanticRoles = {
	enumMember: 'syntax.constant',
	'variable.readonly': 'syntax.constant',
	'property.readonly': 'syntax.constant'
};

// Order matters: a later rule wins over an earlier one with the same scope.
const scopeRules = [
	{ name: 'Defaults', role: 'syntax.text', scopes: [] },
	{
		name: 'Variables',
		role: 'syntax.text',
		scopes: [
			'source',
			'meta.block',
			'text',
			'variable',
			'support.other.variable',
			'constant.character',
			'variable.parameter',
			'meta.import',
			'variable.other.readwrite.alias',
			'variable.other.property',
			'support.variable.property.dom',
			'meta.method.body.java',
			'variable.parameter.function.swift'
		]
	},
	{ name: 'Comments', role: 'syntax.comment', scopes: ['comment'] },
	{
		name: 'Punctuation',
		role: 'syntax.punctuation',
		scopes: [
			'meta.brace',
			'punctuation',
			'punctuation.section.embedded.end',
			'keyword.operator.class',
			'keyword.operator.access.dot.rust',
			'meta.parameter-clause.swift'
		]
	},
	{
		name: 'Array punctuation',
		role: 'syntax.array-punctuation',
		scopes: ['punctuation.section.array']
	},
	{
		name: 'Constants',
		role: 'syntax.constant',
		scopes: [
			'constant.other',
			'constant.character.escape',
			'constant.numeric',
			'variable.other.constant',
			'support.constant.core',
			'support.constant.property-value',
			'meta.property-value',
			'constant.language',
			'support.variable.dom',
			'constant.keyword.clojure',
			'support.constant.swift'
		]
	},
	{
		name: 'Function calls',
		role: 'syntax.function',
		scopes: ['entity.name.function', 'support.function']
	},
	{
		name: 'Types',
		role: 'syntax.type',
		scopes: [
			'storage.type',
			'entity.name.type',
			'meta.type.parameters',
			'support.class.builtin',
			'meta.type_params',
			'meta.type.annotation',
			'support.type.primitive',
			'support.type.builtin',
			'support.class',
			'support.type.core',
			'meta.class',
			'keyword.other.type',
			'meta.function.parameters.php',
			'support.type.swift'
		]
	},
	{
		name: 'This',
		role: 'syntax.self',
		scopes: [
			'variable.language.this',
			'variable.language.super',
			'variable.parameter.function.language.special.self.python',
			'variable.language.special.self.python'
		]
	},
	{
		name: 'Keywords',
		role: 'syntax.keyword',
		scopes: [
			'storage.type.js',
			'storage.type.ts',
			'storage.type.type.ts',
			'keyword',
			'storage.modifier',
			'storage.type.function',
			'storage.type.class',
			'storage.type.rust',
			'storage.type.struct.swift',
			'storage.type.extension.swift'
		]
	},
	{
		name: 'Attributes and properties',
		role: 'syntax.property',
		scopes: [
			'meta.object-literal.key',
			'meta.structure.dictionary',
			'support.type.property-name',
			'support.type.vendored.property-name',
			'entity.other.attribute-name'
		]
	},
	{
		name: 'Strings and regular expressions',
		role: 'syntax.string',
		scopes: [
			'string',
			'string.regexp',
			'constant.other.character-class',
			'meta.attribute-selector'
		]
	},
	{
		name: 'String quotes',
		role: 'syntax.string-delimiter',
		scopes: ['punctuation.definition.string']
	},
	{
		name: 'DOM Elements',
		role: 'syntax.tag',
		scopes: [
			'entity.name.tag',
			'support.class.component.js',
			'entity.other.attribute-name.id.css',
			'entity.other.attribute-name.class.css'
		]
	},
	{
		name: 'Operators',
		role: 'syntax.operator',
		scopes: [
			'keyword.operator',
			'support.variable.object',
			'keyword.control.anchor.regexp',
			'entity.name.operator.cpp'
		]
	},
	{
		name: 'Markdown headings',
		role: 'markup.heading',
		scopes: ['markup.heading']
	},
	{
		name: 'Markdown punctuation',
		role: 'markup.link-url',
		scopes: [
			'markup.underline.link',
			'beginning.punctuation.definition',
			'punctuation.definition.string.begin.markdown',
			'punctuation.definition.string.end.markdown'
		]
	},
	{
		name: 'Markdown link text',
		role: 'markup.link-text',
		scopes: ['string.other.link.title.markdown']
	}
];

const emphasisRules = [
	{ name: 'Markdown bold', scope: 'markup.bold.markdown', style: 'strong' },
	{
		name: 'Markdown italic',
		scope: 'markup.italic.markdown',
		style: 'emphasis'
	}
];

const tokenColorFromEmphasisRule = ({ name, scope, style }) => ({
	name,
	scope,
	settings: { fontStyle: fontStyleFromStyle(emphasisStyles[style]) }
});

export const fontStyleFromStyle = ({ fontStyle, fontWeight }) => {
	if (![undefined, 'normal', 'italic'].includes(fontStyle)) {
		throw new Error(`Unsupported font style "${fontStyle}"`);
	}

	// VS Code only knows bold or not: semi-bold and heavier render bold.
	const isBold =
		fontWeight !== undefined && fontWeightFromValue(fontWeight) >= 600;

	const parts = [fontStyle === 'italic' && 'italic', isBold && 'bold'].filter(
		Boolean
	);

	if (parts.length > 0) {
		return parts.join(' ');
	}

	return fontStyle === 'normal' ? 'normal' : undefined;
};

const settingsFromRole = (tokens, role) => {
	const fontStyle = withTokenPath(role, () =>
		fontStyleFromStyle(styleAt(tokens, role))
	);
	const foreground = colorAt(tokens, role);

	return fontStyle ? { fontStyle, foreground } : { foreground };
};

const tokenColorFromRule = (tokens, { name, role, scopes }) => {
	const settings = settingsFromRole(tokens, role);

	return scopes.length > 0
		? { name, scope: scopes.join(','), settings }
		: { name, settings };
};

const colorsFromRoles = (tokens, roles) =>
	Object.fromEntries(
		Object.entries(roles).map(([key, role]) => [key, colorAt(tokens, role)])
	);

export const vscodeThemeFromTokens = (tokens) => ({
	$schema: 'vscode://schemas/color-theme',
	type: 'dark',
	semanticHighlighting: true,
	semanticTokenColors: colorsFromRoles(tokens, semanticRoles),
	colors: colorsFromRoles(tokens, workbenchRoles),
	tokenColors: [
		...scopeRules.map((rule) => tokenColorFromRule(tokens, rule)),
		...emphasisRules.map(tokenColorFromEmphasisRule)
	]
});
