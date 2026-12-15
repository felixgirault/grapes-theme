import { emphasisStyles } from './emphasis.mjs';
import { valuesFromRoles } from './roles.mjs';
import { colorAt, styleAt } from './tokens.mjs';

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
	'editorLineNumber.foreground': 'ui.gutter',
	'editorLineNumber.activeForeground': 'ui.foreground-muted',
	// Older VS Code versions, down to engines.vscode, only read these two.
	'editorIndentGuide.background': 'ui.guide',
	'editorIndentGuide.activeBackground': 'ui.gutter',
	'editorIndentGuide.background1': 'ui.guide',
	'editorIndentGuide.activeBackground1': 'ui.gutter',
	'editor.wordHighlightBackground': 'ui.selection-match',
	'editor.wordHighlightStrongBackground': 'ui.selection-match',
	'editor.findMatchBackground': 'ui.search-match',
	'editor.findMatchHighlightBackground': 'ui.selection-match',
	'editorGroup.border': 'ui.guide',
	'editorGroupHeader.tabsBackground': 'ui.line-highlight',
	'tab.activeBackground': 'ui.background',
	'tab.activeForeground': 'ui.foreground',
	'tab.inactiveBackground': 'ui.line-highlight',
	'tab.inactiveForeground': 'ui.foreground-muted',
	'tab.border': 'ui.guide',
	'editorWidget.background': 'ui.line-highlight',
	'editorWidget.border': 'ui.guide',
	'editorHoverWidget.background': 'ui.line-highlight',
	'editorHoverWidget.border': 'ui.guide',
	'editorSuggestWidget.background': 'ui.line-highlight',
	'editorSuggestWidget.border': 'ui.guide',
	'editorSuggestWidget.selectedBackground': 'ui.guide',
	'titleBar.activeBackground': 'ui.background',
	'titleBar.activeForeground': 'ui.foreground-muted',
	'titleBar.inactiveBackground': 'ui.background',
	'titleBar.inactiveForeground': 'ui.foreground-faint',
	'titleBar.border': 'ui.guide',
	'activityBar.background': 'ui.background',
	'activityBar.foreground': 'ui.foreground',
	'activityBar.inactiveForeground': 'ui.foreground-faint',
	'activityBar.activeBorder': 'ui.accent',
	'activityBar.border': 'ui.guide',
	'activityBarBadge.background': 'ui.accent',
	'activityBarBadge.foreground': 'ui.background',
	'sideBar.background': 'ui.background',
	'sideBar.foreground': 'ui.foreground-muted',
	'sideBar.border': 'ui.guide',
	'sideBarSectionHeader.background': 'ui.background',
	'sideBarSectionHeader.border': 'ui.guide',
	'panel.background': 'ui.background',
	'panel.border': 'ui.guide',
	'panelTitle.activeForeground': 'ui.foreground',
	'panelTitle.activeBorder': 'ui.accent',
	'panelTitle.inactiveForeground': 'ui.foreground-faint',
	'statusBar.background': 'ui.background',
	'statusBar.foreground': 'ui.foreground-muted',
	'statusBar.border': 'ui.guide',
	'statusBar.noFolderBackground': 'ui.background',
	'statusBarItem.remoteBackground': 'ui.background',
	'statusBarItem.remoteForeground': 'ui.foreground-muted',
	focusBorder: 'ui.accent',
	'progressBar.background': 'ui.accent',
	'textLink.foreground': 'ui.accent',
	'textLink.activeForeground': 'ui.accent-hover',
	'badge.background': 'ui.guide',
	'badge.foreground': 'ui.foreground',
	'button.background': 'ui.accent',
	'button.foreground': 'ui.background',
	'button.hoverBackground': 'ui.accent-hover',
	'input.background': 'ui.line-highlight',
	'input.foreground': 'ui.foreground',
	'input.border': 'ui.guide',
	'input.placeholderForeground': 'ui.foreground-faint',
	'dropdown.background': 'ui.line-highlight',
	'dropdown.border': 'ui.guide',
	'quickInput.background': 'ui.line-highlight',
	'list.hoverBackground': 'ui.line-highlight',
	'list.activeSelectionBackground': 'ui.guide',
	'list.activeSelectionForeground': 'ui.foreground',
	'list.inactiveSelectionBackground': 'ui.guide',
	'terminal.background': 'ui.background',
	'terminal.foreground': 'ui.foreground',
	'terminal.ansiBlack': 'terminal.black',
	'terminal.ansiRed': 'terminal.red',
	'terminal.ansiGreen': 'terminal.green',
	'terminal.ansiYellow': 'terminal.yellow',
	'terminal.ansiBlue': 'terminal.blue',
	'terminal.ansiMagenta': 'terminal.magenta',
	'terminal.ansiCyan': 'terminal.cyan',
	'terminal.ansiWhite': 'terminal.white',
	'terminal.ansiBrightBlack': 'terminal.bright-black',
	'terminal.ansiBrightRed': 'terminal.bright-red',
	'terminal.ansiBrightGreen': 'terminal.bright-green',
	'terminal.ansiBrightYellow': 'terminal.bright-yellow',
	'terminal.ansiBrightBlue': 'terminal.bright-blue',
	'terminal.ansiBrightMagenta': 'terminal.bright-magenta',
	'terminal.ansiBrightCyan': 'terminal.bright-cyan',
	'terminal.ansiBrightWhite': 'terminal.bright-white'
};

// VS Code falls back to its own scopes for semantic tokens, which miss
// object keys (white) and namespaces, and turn every const local cyan.
const semanticRoles = {
	enumMember: 'syntax.constant',
	namespace: 'syntax.type',
	'property.declaration': 'syntax.property',
	'variable.readonly': 'syntax.constant',
	'variable.readonly.local': 'syntax.text',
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

// An empty string is VS Code's way to reset a style inherited from a
// broader scope, so a role that sets any style always writes one.
export const fontStyleFromStyle = ({ fontStyle, fontWeight }) => {
	if (fontStyle === undefined && fontWeight === undefined) {
		return undefined;
	}

	// VS Code only knows bold or not: semi-bold and heavier render bold.
	return [fontStyle === 'italic' && 'italic', fontWeight >= 600 && 'bold']
		.filter(Boolean)
		.join(' ');
};

const settingsFromRole = (tokens, role) => {
	const fontStyle = fontStyleFromStyle(styleAt(tokens, role));
	const foreground = colorAt(tokens, role);

	return fontStyle === undefined ? { foreground } : { fontStyle, foreground };
};

const tokenColorFromRule = (tokens, { name, role, scopes }) => {
	const settings = settingsFromRole(tokens, role);

	return scopes.length > 0
		? { name, scope: scopes.join(','), settings }
		: { name, settings };
};

const colorsFromRoles = (tokens, roles) =>
	valuesFromRoles(roles, (role) => colorAt(tokens, role));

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
