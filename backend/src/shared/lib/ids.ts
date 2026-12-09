import { notFound } from "../http/errors.ts";

const MAX_INT_ID = 2_147_483_647;
const ID_PATTERN = /^[1-9]\d{0,9}$/;

export function parseId(value: unknown): number | null {
  if (typeof value !== "string" || !ID_PATTERN.test(value)) return null;
  const id = Number(value);
  return id <= MAX_INT_ID ? id : null;
}

export function parseIdOrNotFound(value: unknown): number {
  const id = parseId(value);
  if (id === null) throw notFound();
  return id;
}
