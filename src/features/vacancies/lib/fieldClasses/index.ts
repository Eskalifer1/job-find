/** Classes the filter form's text, select and button controls share. */
const FIELD_CLASSES = {
  /** The bordered, white, 44px-tall box of a text input or select; the border darkens on focus. */
  CONTROL:
    'h-11 w-full appearance-none rounded-control border border-line bg-surface px-3 text-base text-ink placeholder:text-muted focus:border-ink',
  /** Room for a 24px icon and its 8px gap inside the control, on the side the icon sits. */
  ICON_START_PADDING: 'pl-11',
  ICON_END_PADDING: 'pr-11',
} as const;

export { FIELD_CLASSES };
