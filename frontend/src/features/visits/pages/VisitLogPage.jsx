import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  createVisit,
  deleteVisit,
  getVisitRecap,
  listVisits,
  updateVisit,
} from '../../../api/visits.js';
import EmptyState from '../../../components/EmptyState.jsx';
import ErrorMessage from '../../../components/ErrorMessage.jsx';
import PageHeader from '../../../components/PageHeader.jsx';
import ShareButton from '../../../components/ShareButton.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useFetch } from '../../../hooks/useFetch.js';
import { drawRecapCard } from '../../../utils/shareCards.js';
import PassportBook from '../components/PassportBook.jsx';
import QuadrantFilter from '../components/QuadrantFilter.jsx';
import StampEarned from '../components/StampEarned.jsx';
import TasteMap from '../components/TasteMap.jsx';
import VisitForm from '../components/VisitForm.jsx';
import VisitItem from '../components/VisitItem.jsx';
import VisitItemSkeleton from '../components/VisitItemSkeleton.jsx';
import VisitInsights from '../components/VisitInsights.jsx';
import VisitStats from '../components/VisitStats.jsx';
import { newlyEarned, passportFrom } from '../passport.js';
import { QUADRANTS, quadrantOf } from '../tasteQuadrants.js';
import './VisitLogPage.css';

const SKELETONS = 3;
// Visit cards render a page at a time, so a long log stays quick to scroll.
const PAGE_SIZE = 20;
const monthFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

// Visits arrive newest first; keep that order and start a new group at each month.
// The server's list with optimistic saves merged in (newest first) and deletes taken out.
function applyOptimistic(items, { saved, removed }) {
  const merged = items.map((v) => saved[v._id] ?? v);
  const added = Object.values(saved).filter((v) => !items.some((item) => item._id === v._id));
  return [...added, ...merged]
    .filter((v) => !removed.includes(v._id))
    .sort((a, b) => b.visitDate.localeCompare(a.visitDate));
}

function groupByMonth(visits) {
  const groups = [];
  for (const visit of visits) {
    const label = monthFormat.format(new Date(visit.visitDate));
    if (groups.at(-1)?.label !== label) groups.push({ label, visits: [] });
    groups.at(-1).visits.push(visit);
  }
  return groups;
}

// The recap is fetched only when someone asks to share it.
async function makeRecapImage() {
  const year = new Date().getFullYear();
  const { recap } = await getVisitRecap(year);
  if (recap.meals === 0) throw new Error(`Log a visit from ${year} first.`);
  return {
    blob: await drawRecapCard(recap),
    fileName: `my-${year}-in-kitchens.png`,
    title: `My ${year} in kitchens`,
  };
}

export default function VisitLogPage() {
  useDocumentTitle('Visit Log');
  const [params, setParams] = useSearchParams();
  const fromReport = params.get('restaurant')
    ? {
        _id: params.get('restaurant'),
        name: params.get('name') || 'Selected restaurant',
        neighborhood: params.get('hood') || undefined,
      }
    : null;

  const { data, error, loading, reload } = useFetch(listVisits);
  // Optimistic changes: a saved or deleted visit shows at once, before the reload lands. They
  // belong to one response, so a fresh response from the server replaces them.
  const [optimistic, setOptimistic] = useState({ data: null, saved: {}, removed: [] });
  const pending = optimistic.data === data ? optimistic : { saved: {}, removed: [] };
  const visits = applyOptimistic(data?.items ?? [], pending);
  const passport = passportFrom(visits);
  const stampedHoods = passport.stamps.map((stamp) => stamp.neighborhood);
  // null = closed, 'new' = creating, otherwise the visit being edited
  const [editing, setEditing] = useState(fromReport ? 'new' : null);
  const [actionError, setActionError] = useState(null);
  const [quadrant, setQuadrant] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // When the form closes, put keyboard focus back on what opened it: the visit's own Edit
  // button, or "+ Log a visit".
  const newButtonRef = useRef(null);
  const returnFocusTo = useRef(null);
  useEffect(() => {
    if (editing !== null || !returnFocusTo.current) return;
    const target = returnFocusTo.current;
    returnFocusTo.current = null;
    const editButton =
      target !== 'new' && document.querySelector(`#visit-${target} [data-edit-visit]`);
    (editButton || newButtonRef.current)?.focus();
  }, [editing]);

  function closeForm() {
    returnFocusTo.current = editing === 'new' ? 'new' : editing?._id;
    setEditing(null);
    if (fromReport) setParams({}, { replace: true });
  }

  const [earned, setEarned] = useState(null);
  const closeEarned = useCallback(() => setEarned(null), []);

  // Saving a review can earn a passport stamp or seal; compare the passport before and after.
  async function handleSubmit(body) {
    const before = passport;
    const { visit: saved } =
      editing === 'new' ? await createVisit(body) : await updateVisit(editing._id, body);
    const after = passportFrom([saved, ...visits.filter((v) => v._id !== saved._id)]);
    const gained = newlyEarned(before, after);
    if (gained.stamps.length || gained.stickers.length) setEarned(gained);
    setOptimistic({ ...pending, data, saved: { ...pending.saved, [saved._id]: saved } });
    closeForm();
    reload();
  }

  // After a delete, focus moves to the next visit's Edit button (or the previous one, or
  // "+ Log a visit" when none are left), so keyboard users keep their place in the list.
  const focusAfterDelete = useRef(null);
  useEffect(() => {
    const target = focusAfterDelete.current;
    if (!target || document.getElementById(`visit-${target.removed}`)) return;
    focusAfterDelete.current = null;
    const next = target.next && document.querySelector(`#visit-${target.next} [data-edit-visit]`);
    (next || newButtonRef.current)?.focus();
  });

  // The visit disappears straight away; if the server refuses, it comes back with the error.
  async function handleDelete(id) {
    setActionError(null);
    const editButtons = [...document.querySelectorAll('[data-edit-visit]')];
    const at = editButtons.findIndex((b) => b.closest(`#visit-${id}`));
    const neighbour = editButtons[at + 1] ?? editButtons[at - 1];
    focusAfterDelete.current = {
      removed: id,
      next: neighbour?.closest('li[id^="visit-"]')?.id.slice('visit-'.length),
    };
    setOptimistic({ ...pending, data, removed: [...pending.removed, id] });
    try {
      await deleteVisit(id);
      reload();
    } catch (err) {
      setOptimistic({ ...pending, data, removed: pending.removed.filter((r) => r !== id) });
      setActionError(err.message);
    }
  }

  // Picking a dot shows its quadrant and brings its card into view.
  function handleSelect(visit) {
    setSelectedId(visit._id);
    setQuadrant(quadrantOf(visit));
    // Make sure the picked visit's card is rendered, even if it sits past the first page.
    const inQuadrant = visits.filter((v) => quadrantOf(v) === quadrantOf(visit));
    setVisibleCount(Math.max(PAGE_SIZE, inQuadrant.indexOf(visit) + 1));
    requestAnimationFrame(() =>
      document
        .getElementById(`visit-${visit._id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    );
  }

  const matching = quadrant === 'all' ? visits : visits.filter((v) => quadrantOf(v) === quadrant);
  const shown = matching.slice(0, visibleCount);
  const hiddenCount = matching.length - shown.length;
  const filterOptions = [
    { key: 'all', label: 'All visits', count: visits.length },
    ...QUADRANTS.map((q) => ({
      ...q,
      count: visits.filter((v) => quadrantOf(v) === q.key).length,
    })),
  ];

  return (
    <section>
      <PageHeader
        title="Visit Log"
        lead="Every meal, pinned to what the kitchen’s inspection record looked like that day."
        actions={
          editing === null && (
            <>
              {visits.length > 0 && (
                <ShareButton
                  label={`Share my ${new Date().getFullYear()}`}
                  makeImage={makeRecapImage}
                />
              )}
              <button
                ref={newButtonRef}
                type="button"
                className="btn btn--primary"
                onClick={() => setEditing('new')}
              >
                + Log a visit
              </button>
            </>
          )
        }
      />

      {editing === 'new' && (
        <VisitForm
          key="new"
          initialRestaurant={fromReport ?? undefined}
          stampedHoods={stampedHoods}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {actionError && <ErrorMessage message={actionError} />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {!error && loading && !data && (
        <ul className="visit-log__list" aria-busy="true">
          <li className="visually-hidden">Loading your visits…</li>
          {Array.from({ length: SKELETONS }, (_, i) => (
            <li key={i} aria-hidden="true">
              <VisitItemSkeleton />
            </li>
          ))}
        </ul>
      )}
      {!error && data && visits.length === 0 && (
        <EmptyState title="No visits yet">
          <p>
            Log your first visit and we’ll show how the kitchen was doing that day. Write a review
            with it to earn the first stamp in your food passport.
          </p>
        </EmptyState>
      )}
      {visits.length > 0 && (
        <div className="visit-log__overview">
          <PassportBook passport={passport} />
          <VisitStats visits={visits} />
          <VisitInsights visits={visits} />
          <TasteMap
            visits={visits}
            quadrant={quadrant}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
          <QuadrantFilter
            options={filterOptions}
            value={quadrant}
            onChange={(key) => {
              setQuadrant(key);
              setSelectedId(null);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </div>
      )}
      {visits.length > 0 && matching.length === 0 && (
        <p className="visit-log__none">No visits in this corner yet.</p>
      )}
      {groupByMonth(shown).map((group) => (
        <section key={group.label} className="visit-log__month" aria-label={group.label}>
          <h2 className="visit-log__month-title">{group.label}</h2>
          <ul className="visit-log__list">
            {group.visits.map((visit) => (
              <li
                key={visit._id}
                id={`visit-${visit._id}`}
                className={editing?._id === visit._id ? 'visit-log__editing' : undefined}
              >
                {/* Edit happens in place, where the user clicked, not at the top of the page. */}
                {editing?._id === visit._id ? (
                  <VisitForm
                    key={visit._id}
                    visit={visit}
                    stampedHoods={stampedHoods}
                    onSubmit={handleSubmit}
                    onCancel={closeForm}
                  />
                ) : (
                  <VisitItem
                    visit={visit}
                    highlighted={visit._id === selectedId}
                    onEdit={() => setEditing(visit)}
                    onDelete={() => handleDelete(visit._id)}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {hiddenCount > 0 && (
        <div className="visit-log__more">
          <p className="visit-log__more-count">
            Showing {shown.length} of {matching.length} visits
          </p>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          >
            Show {Math.min(PAGE_SIZE, hiddenCount)} more
          </button>
        </div>
      )}
      {earned && <StampEarned earned={earned} onClose={closeEarned} />}
    </section>
  );
}

// Takes no props.
VisitLogPage.propTypes = {};
