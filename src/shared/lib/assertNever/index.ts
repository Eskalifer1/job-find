/** A new union variant fails `tsc` here; at runtime it throws if one slips through. */
function assertNever(value: never): never {
  throw new Error(`Unhandled variant: ${String(value)}`);
}

export { assertNever };
