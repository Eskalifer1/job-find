/** The router `state` a link from the list carries, so the details page can offer a way back. */
const FROM_LIST_STATE = { fromList: true } as const;

/**
 * Whether a location's `state` (`unknown` to the router) is the one the list's links carry.
 * Anything else, such as a pasted link's `null`, says the User did not come from the list.
 */
function isFromListState(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'fromList' in state &&
    state.fromList === FROM_LIST_STATE.fromList
  );
}

export { FROM_LIST_STATE, isFromListState };
