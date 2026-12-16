// Structured logs: one JSON object per line, so a host like Render can search and filter them.
function write(level, message, fields) {
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...fields });
  if (level === 'error') console.error(line);
  else if (process.env.NODE_ENV !== 'test') console.info(line);
}

export const logger = {
  info: (message, fields = {}) => write('info', message, fields),
  warn: (message, fields = {}) => write('warn', message, fields),
  error: (message, fields = {}) => write('error', message, fields),
};
