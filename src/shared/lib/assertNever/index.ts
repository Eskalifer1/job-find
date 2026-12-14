/**
 * Ends a `switch` over a union: while every variant is handled the argument is `never` and this
 * compiles; a new variant fails `tsc` here. It throws if one ever slips through at runtime.
 */
function assertNever(value: never): never {
  throw new Error(`Unhandled variant: ${String(value)}`);
}

export { assertNever };
