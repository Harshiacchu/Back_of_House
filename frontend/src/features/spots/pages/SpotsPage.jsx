import { useEffect, useRef, useState } from 'react';

import {
  createSpotList,
  deleteSpotList,
  listSpotLists,
  updateSpotList,
} from '../../../api/spots.js';
import EmptyState from '../../../components/EmptyState.jsx';
import ErrorMessage from '../../../components/ErrorMessage.jsx';
import LoadingState from '../../../components/LoadingState.jsx';
import PageHeader from '../../../components/PageHeader.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useFetch } from '../../../hooks/useFetch.js';
import HowItWorks from '../../polls/components/HowItWorks.jsx';
import SpotListCard from '../components/SpotListCard.jsx';
import SpotListForm from '../components/SpotListForm.jsx';
import './SpotsPage.css';

const STEPS = [
  { title: 'Make a list.', text: 'Name it, like “Date night” or “Want to try”.' },
  {
    title: 'Add restaurants.',
    text: 'Search and add up to 50, each with a note of your own.',
  },
  {
    title: 'Check back.',
    text: 'Each place shows today’s kitchen score and trend, so you’ll see if a favourite starts slipping.',
  },
];
const NOTE = 'Your lists are private. Only you can see them.';

export default function SpotsPage() {
  useDocumentTitle('My Spots');
  const { data, error, loading, reload } = useFetch(listSpotLists);
  // null = closed, 'new' = creating, otherwise the list being edited
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState(null);
  // Read out by screen readers after a save or delete.
  const [status, setStatus] = useState('');
  const newButtonRef = useRef(null);
  // The button that opened the form; focus goes back there when it closes.
  const openerRef = useRef(null);

  useEffect(() => {
    if (editing !== null || !openerRef.current) return;
    const opener = openerRef.current.isConnected ? openerRef.current : newButtonRef.current;
    opener?.focus();
    openerRef.current = null;
  }, [editing]);

  function openForm(target, event) {
    openerRef.current = event.currentTarget;
    setStatus('');
    setEditing(target);
  }

  async function handleSubmit(body) {
    if (editing === 'new') await createSpotList(body);
    else await updateSpotList(editing._id, body);
    setStatus('List saved.');
    setEditing(null);
    reload();
  }

  async function handleDelete(id) {
    setActionError(null);
    try {
      await deleteSpotList(id);
      setStatus('List deleted.');
      newButtonRef.current?.focus();
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  const lists = data?.items ?? [];

  return (
    <section className="spots-page">
      <PageHeader
        title="My Spots"
        lead="Your own lists of places you love or want to try, with today’s kitchen score next to each one."
        actions={
          editing === null && (
            <button
              ref={newButtonRef}
              type="button"
              className="btn btn--primary"
              onClick={(e) => openForm('new', e)}
            >
              + New list
            </button>
          )
        }
      />

      <HowItWorks steps={STEPS} note={NOTE} />

      {editing !== null && (
        <SpotListForm
          key={editing === 'new' ? 'new' : editing._id}
          list={editing === 'new' ? undefined : editing}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      )}

      <p className="visually-hidden" role="status">
        {status}
      </p>
      {actionError && <ErrorMessage message={actionError} />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {!error && loading && !data && <LoadingState label="Loading your lists…" />}
      {!error && data && lists.length === 0 && (
        <EmptyState title="No lists yet">
          <p>Make a list like “Date night” or “Want to try” and add restaurants with notes.</p>
        </EmptyState>
      )}
      {lists.map((list) => (
        <SpotListCard
          key={list._id}
          list={list}
          onEdit={(e) => openForm(list, e)}
          onDelete={() => handleDelete(list._id)}
        />
      ))}
    </section>
  );
}

// Takes no props.
SpotsPage.propTypes = {};
