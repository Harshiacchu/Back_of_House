import { useCallback } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

// URL keys owned by pagination. Any filter change should drop them to start again at page 1.
export const PAGE_KEYS = ['page', 'cursor'];

// Client side of keyset pagination, kept in the URL (?page=3&cursor=…) so Back, Forward,
// refresh and shared links all land on the same page. History state remembers the cursors of
// the pages before this one (so Previous is exact without another API) and the total counted
// on page 1. A shared link has no history state: there Previous goes back to the first page.
export function useCursorPagination() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const cursor = params.get('cursor') || null;
  const page = cursor ? Math.max(2, Number.parseInt(params.get('page'), 10) || 2) : 1;
  const saved = location.state?.pagination;
  const stack = cursor && saved?.stack?.at(-1) === cursor ? saved.stack : [cursor].filter(Boolean);
  const knownTotal = Number.isFinite(saved?.total) ? saved.total : null;
  const exactPrevious = page <= 2 || stack.length >= 2;

  const go = useCallback(
    (nextStack, nextPage, total) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextStack.length) {
            next.set('page', String(nextPage));
            next.set('cursor', nextStack.at(-1));
          } else {
            PAGE_KEYS.forEach((key) => next.delete(key));
          }
          return next;
        },
        { state: { pagination: { stack: nextStack, total } } },
      ),
    [setParams],
  );

  const next = useCallback(
    (nextCursor, total) => go([...stack, nextCursor], page + 1, total ?? knownTotal),
    [go, stack, page, knownTotal],
  );

  const previous = useCallback(
    () => (exactPrevious ? go(stack.slice(0, -1), page - 1, knownTotal) : go([], 1, knownTotal)),
    [go, stack, page, knownTotal, exactPrevious],
  );

  return {
    cursor,
    pageIndex: page - 1,
    knownTotal,
    next,
    previous,
    previousLabel: exactPrevious ? 'Previous' : 'First page',
  };
}
