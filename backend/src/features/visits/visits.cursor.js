// Visit Log page cursors: the date and id of the last visit on the previous page.
export const encodeCursor = (visitDate, id) =>
  Buffer.from(`${visitDate.toISOString()}|${id}`).toString('base64url');

// Returns null for a missing or malformed cursor, so a bad one simply starts from the top.
export function decodeCursor(cursor, toId) {
  if (!cursor) return null;
  const [iso, id] = Buffer.from(cursor, 'base64url').toString().split('|');
  const visitDate = new Date(iso);
  if (Number.isNaN(visitDate.getTime()) || !id) return null;
  try {
    return { visitDate, id: toId(id) };
  } catch {
    return null;
  }
}
