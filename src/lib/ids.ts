// Checks for ids that arrive from outside (URLs, request bodies), shared by
// every route and page that receives one.

// A UUID looks like 8-4-4-4-12 hex characters, e.g.
// 3f2b8c1e-7a4d-4e2b-9c1f-0a6b5d4e3c2a. `/i` = ignore upper/lower case.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Check the format BEFORE querying: Postgres throws an error (a 500) if it is
// asked to compare a uuid column with text that isn't a UUID, like "hello".
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}
