export const valuesFromRoles = (roles, valueFromRole) =>
	Object.fromEntries(
		Object.entries(roles).map(([key, role]) => [key, valueFromRole(role)])
	);
