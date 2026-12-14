/** The parts of a mouse event that decide whether a click stays in this tab. */
interface ClickModifiers {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/**
 * Whether a click is the browser's ordinary "follow this link here": the primary button and no
 * modifier key. Any other click opens a tab or window, a keyboard activation counts as plain.
 */
function isPlainPrimaryClick(event: ClickModifiers): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export { isPlainPrimaryClick };
