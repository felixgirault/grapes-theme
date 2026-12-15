import { emphasisStyles } from './emphasis.mjs';
import { colorAt, styleAt } from './tokens.mjs';

const styleRoles = {
	background: 'ui.background',
	'surface.background': 'ui.line-highlight',
	'elevated_surface.background': 'ui.line-highlight',
	'panel.background': 'ui.background',
	'editor.background': 'ui.background',
	'editor.gutter.background': 'ui.background',
	'title_bar.background': 'ui.background',
	'status_bar.background': 'ui.background',
	'toolbar.background': 'ui.background',
	'tab_bar.background': 'ui.line-highlight',
	'tab.inactive_background': 'ui.line-highlight',
	'tab.active_background': 'ui.background',
	'element.hover': 'ui.line-highlight',
	'element.selected': 'ui.guide',
	'ghost_element.hover': 'ui.line-highlight',
	'ghost_element.selected': 'ui.guide',
	border: 'ui.guide',
	'border.variant': 'ui.guide',
	'border.focused': 'ui.accent',
	'border.selected': 'ui.accent',
	text: 'ui.foreground',
	'text.muted': 'ui.foreground-muted',
	'text.placeholder': 'ui.foreground-faint',
	'text.disabled': 'ui.foreground-faint',
	'text.accent': 'ui.accent',
	'editor.foreground': 'ui.foreground',
	'editor.line_number': 'ui.gutter',
	'editor.active_line_number': 'ui.foreground-muted',
	'editor.active_line.background': 'ui.line-highlight',
	'editor.wrap_guide': 'ui.guide',
	'editor.active_wrap_guide': 'ui.guide',
	'editor.invisible': 'ui.guide',
	'editor.indent_guide': 'ui.guide',
	'editor.indent_guide_active': 'ui.gutter',
	// VS Code's selection-match color highlights other occurrences.
	'editor.document_highlight.read_background': 'ui.selection-match',
	'editor.document_highlight.write_background': 'ui.selection-match',
	'search.match_background': 'ui.search-match',
	'terminal.background': 'ui.background',
	'terminal.foreground': 'ui.foreground',
	'terminal.ansi.background': 'ui.background',
	'terminal.ansi.black': 'terminal.black',
	'terminal.ansi.red': 'terminal.red',
	'terminal.ansi.green': 'terminal.green',
	'terminal.ansi.yellow': 'terminal.yellow',
	'terminal.ansi.blue': 'terminal.blue',
	'terminal.ansi.magenta': 'terminal.magenta',
	'terminal.ansi.cyan': 'terminal.cyan',
	'terminal.ansi.white': 'terminal.white',
	'terminal.ansi.bright_black': 'terminal.bright-black',
	'terminal.ansi.bright_red': 'terminal.bright-red',
	'terminal.ansi.bright_green': 'terminal.bright-green',
	'terminal.ansi.bright_yellow': 'terminal.bright-yellow',
	'terminal.ansi.bright_blue': 'terminal.bright-blue',
	'terminal.ansi.bright_magenta': 'terminal.bright-magenta',
	'terminal.ansi.bright_cyan': 'terminal.bright-cyan',
	'terminal.ansi.bright_white': 'terminal.bright-white'
};

// Zed's highlight names come from Tree-sitter captures; this covers every
// name its built-in One Dark theme styles, except the diff ones.
const syntaxRoles = {
	attribute: 'syntax.property',
	boolean: 'syntax.constant',
	comment: 'syntax.comment',
	'comment.doc': 'syntax.comment',
	constant: 'syntax.constant',
	constructor: 'syntax.type',
	embedded: 'syntax.text',
	enum: 'syntax.type',
	function: 'syntax.function',
	hint: 'syntax.comment',
	keyword: 'syntax.keyword',
	label: 'syntax.text',
	link_text: 'markup.link-text',
	link_uri: 'markup.link-url',
	namespace: 'syntax.type',
	number: 'syntax.constant',
	operator: 'syntax.operator',
	predictive: 'syntax.comment',
	preproc: 'syntax.keyword',
	primary: 'syntax.text',
	property: 'syntax.property',
	punctuation: 'syntax.punctuation',
	'punctuation.bracket': 'syntax.punctuation',
	'punctuation.delimiter': 'syntax.punctuation',
	'punctuation.list_marker': 'markup.link-url',
	'punctuation.markup': 'markup.link-url',
	'punctuation.special': 'syntax.punctuation',
	selector: 'syntax.tag',
	'selector.pseudo': 'syntax.property',
	string: 'syntax.string',
	'string.escape': 'syntax.constant',
	'string.regex': 'syntax.string',
	'string.special': 'syntax.string',
	'string.special.symbol': 'syntax.constant',
	tag: 'syntax.tag',
	'text.literal': 'syntax.text',
	title: 'markup.heading',
	type: 'syntax.type',
	variable: 'syntax.text',
	'variable.parameter': 'syntax.text',
	'variable.special': 'syntax.self',
	variant: 'syntax.constant'
};

const emphasisNames = {
	emphasis: 'emphasis',
	'emphasis.strong': 'strong'
};

// Zed only accepts weights in hundreds, from 100 to 900.
const zedFontWeightFromWeight = (weight) =>
	Math.min(900, Math.max(100, Math.round(weight / 100) * 100));

export const highlightFromStyle = ({ fontStyle, fontWeight }) => ({
	...(fontStyle !== undefined && { font_style: fontStyle }),
	...(fontWeight !== undefined && {
		font_weight: zedFontWeightFromWeight(fontWeight)
	})
});

const highlightFromRole = (tokens, role) => ({
	color: colorAt(tokens, role),
	...highlightFromStyle(styleAt(tokens, role))
});

const mappedValues = (roles, valueFromRole) =>
	Object.fromEntries(
		Object.entries(roles).map(([key, role]) => [key, valueFromRole(role)])
	);

export const zedThemeFromTokens = (tokens, { author }) => ({
	$schema: 'https://zed.dev/schema/themes/v0.2.0.json',
	name: 'Grapes',
	author,
	themes: [
		{
			name: 'Grapes',
			appearance: 'dark',
			style: {
				...mappedValues(styleRoles, (role) => colorAt(tokens, role)),
				accents: [1, 2, 3, 4, 5, 6].map((level) =>
					colorAt(tokens, `bracket.level-${level}`)
				),
				players: [
					{
						cursor: colorAt(tokens, 'ui.cursor'),
						background: colorAt(tokens, 'ui.cursor'),
						selection: colorAt(tokens, 'ui.selection')
					}
				],
				syntax: {
					...mappedValues(syntaxRoles, (role) => highlightFromRole(tokens, role)),
					...mappedValues(emphasisNames, (style) =>
						highlightFromStyle(emphasisStyles[style])
					)
				}
			}
		}
	]
});

const tomlString = (value) => JSON.stringify(value);

const urlFromRepository = (repository) => {
	if (typeof repository?.url !== 'string') {
		throw new Error('package.json needs a repository.url for the Zed manifest');
	}

	return repository.url.replace(/\.git$/, '');
};

export const zedExtensionToml = ({ version, author, repository }) =>
	[
		'id = "grapes-theme"',
		'name = "Grapes"',
		`version = ${tomlString(version)}`,
		'schema_version = 1',
		`authors = [${tomlString(author)}]`,
		'description = "A calm and clutter-free dark theme"',
		`repository = ${tomlString(urlFromRepository(repository))}`,
		''
	].join('\n');
