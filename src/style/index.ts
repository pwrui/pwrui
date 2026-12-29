export const universalColorNames = [
	"background", "onBackground", "surface", "surfaceDim", "surfaceBright", "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer", "surfaceContainerHigh", "surfaceContainerHighest", "onSurface", "surfaceVariant", "onSurfaceVariant", "inverseSurface", "inverseOnSurface", "outline", "outlineVariant", "shadow", "scrim", "surfaceTint", "error", "onError", "errorContainer", "onErrorContainer",
] as const;

export const schemeColorNames = [
	"primary", "onPrimary", "primaryContainer", "onPrimaryContainer", "inversePrimary", "primaryFixed", "primaryFixedDim", "onPrimaryFixed", "onPrimaryFixedVariant",
] as const;

export const colorSchemes = {
	purple: "#7900eb",
	blue: "#0085eb",
	teal: "#13c2d9",
	green: "#00b43c",
	yellow: "#ffea00",
	orange: "#d28614",
	red: "#782424",
} as const;

type ColorScheme = keyof typeof colorSchemes;

type DiscreteColorName<Scheme extends string, Name = typeof schemeColorNames[number]> =
	Name extends `primary${infer Suffix}` ? `${Scheme}${Suffix}`
	: Name extends `${infer Prefix}Primary${infer Suffix}` ? `${Prefix}${Capitalize<Scheme>}${Suffix}`
	: never;

export const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

export const discreteColorNames = Object.keys(colorSchemes).flatMap(scheme =>
	schemeColorNames.map(name => name.replace("primary", scheme).replace("Primary", capitalize(scheme)))
) as DiscreteColorName<ColorScheme>[];

export const customColorNames = [
	"outlineOptional"
] as const;

export const allColorNames = [...universalColorNames, ...schemeColorNames, ...discreteColorNames, ...customColorNames] as const;

export const toKebapCase = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

export type Scheme = "primary" | ColorScheme;

export const COLOR = Object.fromEntries(allColorNames.map(key => [key, `var(--color-${toKebapCase(key)})`])) as Record<typeof allColorNames[number], string>;