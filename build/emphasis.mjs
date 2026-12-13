// Markdown emphasis has a style but no color of its own, so it has no
// color token; every editor generator renders these styles.
export const emphasisStyles = {
	strong: { fontWeight: 700 },
	emphasis: { fontStyle: 'italic' }
};
