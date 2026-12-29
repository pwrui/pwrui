import { writeFileSync } from "fs";
import { resolve } from "path";
import { argbFromHex, Hct, hexFromArgb, MaterialDynamicColors, SchemeExpressive } from "@material/material-color-utilities";
import { allColorNames, colorSchemes, schemeColorNames, toKebapCase, universalColorNames } from "./index.js";

const createSchemes = (hex: string, hueOffset = 0) => {
  const hct = Hct.fromInt(argbFromHex(hex));
  if (hueOffset) {
    hct.hue = (hct.hue + hueOffset + 360) % 360;
  }
  return {
    light: new SchemeExpressive(hct, false, 0),
    dark: new SchemeExpressive(hct, true, 0),
  };
};

const resolveColor = (token: string, scheme: SchemeExpressive): string => {
  const dynamicColor = (MaterialDynamicColors as Record<string, any>)[token];
  return dynamicColor ? hexFromArgb(dynamicColor.getArgb(scheme)) : "#ffffff";
};

const dynamicSchemes = Object.entries(colorSchemes).map(([name, hex]) => ({
  name,
  universal: createSchemes(hex),
  adjusted: createSchemes(hex, 120),
}));

const buildDynamicMap = (mode: "light" | "dark") => {
  return dynamicSchemes
    .map(({ name: schemeName, universal, adjusted }) => {
      const formatEntries = (tokens: readonly string[], scheme: SchemeExpressive) =>
        tokens.map(token => `"${toKebapCase(token)}": ${resolveColor(token, scheme)}`);

      const entries = [
        ...formatEntries(universalColorNames, universal[mode]),
        ...formatEntries(schemeColorNames, adjusted[mode]),
      ];

      return `"${schemeName}": (\n${entries.join(",\n")}\n)`;
    })
    .join(",\n");
};

const sassVariables = allColorNames
  .map(name => `$color-${toKebapCase(name)}: var(--color-${toKebapCase(name)});`)
  .join("\n");

const sass = `${sassVariables}

$scheme-colors-light: (${buildDynamicMap("light")});
$scheme-colors-dark: (${buildDynamicMap("dark")});`;

writeFileSync(resolve(import.meta.dirname, "color.build.scss"), sass, "utf-8");