const FNV_OFFSET_BASIS = 0x81_1c_9d_c5;
const FNV_PRIME = 0x01_00_01_93;

/**
 * A stable 32-bit FNV-1a hash of `text`, as a non-negative integer. The same text hashes the same
 * in every session, so a derived value (a logo color) never changes between visits.
 */
function hashString(text: string): number {
  let hash = FNV_OFFSET_BASIS;

  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, FNV_PRIME);
  }

  return hash >>> 0;
}

export { hashString };
