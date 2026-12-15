/** Mutation keys for favorites: `all`, `toggle(id)`. They name a request in flight, not cached data. */
const favoriteKeys = {
  all: ['favorites'] as const,
  /** One vacancy's save or remove request, so every button for it can read that it is pending. */
  toggle: (id: number) => [...favoriteKeys.all, 'toggle', id] as const,
};

export { favoriteKeys };
