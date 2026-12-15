import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { createPoll, deletePoll, listPolls, updatePoll } from '../../../api/polls.js';
import EmptyState from '../../../components/EmptyState.jsx';
import ErrorMessage from '../../../components/ErrorMessage.jsx';
import LoadingState from '../../../components/LoadingState.jsx';
import PageHeader from '../../../components/PageHeader.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useFetch } from '../../../hooks/useFetch.js';
import HowItWorks from '../components/HowItWorks.jsx';
import PollCard from '../components/PollCard.jsx';
import PollForm from '../components/PollForm.jsx';
import './PollsPage.css';

const STEPS = [
  { title: 'Start a poll.', text: 'Give it a title and pick 2 to 5 restaurants.' },
  {
    title: 'Share the link.',
    text: 'Open the poll and tap Share link to copy it. Send it to your group.',
  },
  {
    title: 'Everyone votes.',
    text: 'Friends sign in, land on the poll and vote for every place they’d be happy with. Tapping a pick again takes it back.',
  },
  {
    title: 'Pick the winner.',
    text: 'Kitchens sit side by side, with the most votes and the cleanest kitchen tagged.',
  },
];
const NOTE =
  'Polls you started and polls you voted in show up here. Only the person who started a poll can edit or delete it, and removing a restaurant also removes its votes.';

export default function PollsPage() {
  useDocumentTitle('Group Picks');
  const navigate = useNavigate();
  const { data, error, loading, reload } = useFetch(listPolls);
  // null = closed, 'new' = creating, otherwise the poll being edited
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
    if (editing === 'new') {
      // Straight to the new poll, where the share link is.
      const { poll } = await createPoll(body);
      navigate(`/polls/${poll._id}`);
      return;
    }
    await updatePoll(editing._id, body);
    setStatus('Poll saved.');
    setEditing(null);
    reload();
  }

  async function handleDelete(id) {
    setActionError(null);
    try {
      await deletePoll(id);
      setStatus('Poll deleted.');
      newButtonRef.current?.focus();
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  const polls = data?.items ?? [];

  return (
    <section>
      <PageHeader
        title="Group Picks"
        lead="Where are we eating? Put a few places to a vote and compare their kitchens side by side."
        actions={
          editing === null && (
            <button
              ref={newButtonRef}
              type="button"
              className="btn btn--primary"
              onClick={(e) => openForm('new', e)}
            >
              + New poll
            </button>
          )
        }
      />

      <HowItWorks steps={STEPS} note={NOTE} />

      {editing !== null && (
        <PollForm
          key={editing === 'new' ? 'new' : editing._id}
          poll={editing === 'new' ? undefined : editing}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      )}

      <p className="visually-hidden" role="status">
        {status}
      </p>
      {actionError && <ErrorMessage message={actionError} />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {!error && loading && !data && <LoadingState label="Loading your polls…" />}
      {!error && data && polls.length === 0 && (
        <EmptyState title="No polls yet">
          <p>
            Start a poll with two to five restaurants, then share the link with your group. Polls
            your friends share with you show up here once you vote.
          </p>
        </EmptyState>
      )}
      {polls.length > 0 && (
        <ul className="polls-page__list">
          {polls.map((poll) => (
            <li key={poll._id}>
              <PollCard
                poll={poll}
                onEdit={(e) => openForm(poll, e)}
                onDelete={() => handleDelete(poll._id)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Takes no props.
PollsPage.propTypes = {};
