import { formatDuration } from '../messages/duration.js';

export const elapsed = (startedAt, now) => formatDuration((now - startedAt) / 1000);
