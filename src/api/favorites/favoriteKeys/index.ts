const favoriteKeys = {
  all: ['favorites'] as const,
  /** Per vacancy, so every button for it can read the value still in flight. */
  toggle: (id: number) => [...favoriteKeys.all, 'toggle', id] as const,
};

export { favoriteKeys };
