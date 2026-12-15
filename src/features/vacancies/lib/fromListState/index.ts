const FROM_LIST_STATE = { fromList: true } as const;

function isFromListState(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'fromList' in state &&
    state.fromList === FROM_LIST_STATE.fromList
  );
}

export { FROM_LIST_STATE, isFromListState };
