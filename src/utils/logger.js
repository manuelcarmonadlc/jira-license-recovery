/**
 * Structured logging helper.
 * Outputs JSON lines to Forge logs (visible via `forge logs`).
 * Use structured fields (not string interpolation) to make logs filterable.
 */
export const log = {
  info: (message, fields = {}) => console.log(JSON.stringify({ level: 'INFO', message, ...fields })),
  warn: (message, fields = {}) => console.warn(JSON.stringify({ level: 'WARN', message, ...fields })),
  error: (message, fields = {}) => console.error(JSON.stringify({ level: 'ERROR', message, ...fields })),
};
