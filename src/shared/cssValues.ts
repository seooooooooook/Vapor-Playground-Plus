const tokenValues: Record<string, string> = {
  "$000": "0rem",
  "$025": "0.125rem",
  "$050": "0.25rem",
  "$075": "0.375rem",
  "$100": "0.5rem",
  "$150": "0.75rem",
  "$175": "0.875rem",
  "$200": "1rem",
  "$225": "1.125rem",
  "$250": "1.25rem",
  "$300": "1.5rem",
  "$400": "2rem",
  "$500": "2.5rem",
  "$600": "3rem",
  "$700": "3.5rem",
  "$800": "4rem",
  "$900": "4.5rem",
};

const colorTokens: Record<string, string> = {
  "$basic-blue-200": "#dbeafe",
  "$basic-gray-100": "#f1f5f9",
  "$basic-green-200": "#d1fae5",
  "$basic-red-200": "#ffe4e6",
  "$basic-yellow-200": "#fef3c7",
};

const cssLengthPattern =
  /^-?(?:\d+|\d*\.\d+)(?:px|r?em|%|vh|vw|vmin|vmax|ch|ex|lh|cap|ic|svh|svw|lvh|lvw|dvh|dvw|fr|cm|mm|in|pt|pc)$/i;

const unitlessCssValues = new Set(["0", "auto", "inherit", "initial", "unset"]);

export function normalizeCssToken(value: string) {
  return tokenValues[value] ?? colorTokens[value] ?? value;
}

export function normalizeCssLength(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "";
  }

  if (tokenValues[trimmedValue]) {
    return tokenValues[trimmedValue];
  }

  if (
    unitlessCssValues.has(trimmedValue) ||
    cssLengthPattern.test(trimmedValue) ||
    trimmedValue.startsWith("calc(") ||
    trimmedValue.startsWith("min(") ||
    trimmedValue.startsWith("max(") ||
    trimmedValue.startsWith("clamp(") ||
    trimmedValue.startsWith("var(") ||
    trimmedValue.startsWith("$")
  ) {
    return trimmedValue;
  }

  if (/^-?(?:\d+|\d*\.\d+)$/.test(trimmedValue)) {
    return `${trimmedValue}px`;
  }

  return trimmedValue;
}
