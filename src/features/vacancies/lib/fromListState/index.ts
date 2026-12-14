/** The router `state` a link from the list carries, so the details page can offer a way back. */
const FROM_LIST_STATE = { fromList: true } as const;

/** The shape of {@link FROM_LIST_STATE}, for the details page that reads it. */
type FromListState = typeof FROM_LIST_STATE;

export type { FromListState };
export { FROM_LIST_STATE };
