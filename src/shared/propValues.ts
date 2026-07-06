import type { PropValue } from "./types";

export function createPropValue(
  value: string | boolean | number,
  type?: PropValue["type"],
): PropValue {
  if (type === "expression" || type === "object" || type === "array") {
    return { type, value: String(value) };
  }

  if (typeof value === "boolean") {
    return { type: "boolean", value };
  }

  if (typeof value === "number") {
    return { type: "number", value };
  }

  return { type: "string", value };
}

export function getStringValue(value: PropValue | undefined) {
  if (!value) {
    return "";
  }

  return String(value.value);
}

export function getBooleanValue(value: PropValue | undefined) {
  return value?.type === "boolean" ? value.value : false;
}
