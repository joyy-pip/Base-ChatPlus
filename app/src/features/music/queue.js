export const step = (length, index, direction) => (length ? (index + direction + length) % length : -1);
