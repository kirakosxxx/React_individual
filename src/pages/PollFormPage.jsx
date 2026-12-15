import { Link, useNavigate, useParams } from 'react-router-dom';
import { usePolls } from '../context/PollsContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { defaultClosingValue, fromInputValue, toInputValue } from '../logic/dates';
import { newId } from '../api/errors';
import PollForm from '../components/PollForm';
import { EmptyState, ErrorState, Loading } from '../components/StateViews';

/** One page for both routes: /polls/new (create) and /polls/:id/edit (edit). */
export default function PollFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { polls, votes, status, error, reload, createPoll, updatePoll } = usePolls();
  useDocumentTitle(isNew ? 'New poll' : 'Edit poll');

  if (!isNew && status === 'loading') return <Loading label="Loading poll…" />;
  if (!isNew && status === 'error') return <ErrorState message={error} onRetry={reload} />;

  const poll = isNew ? null : polls.find((p) => p.id === id);
  if (!isNew && !poll) {
    return (
      <EmptyState title="Poll not found">
        <Link to="/">Back to all polls</Link>
      </EmptyState>
    );
  }

  const initialValues = isNew
    ? {
        question: '',
        description: '',
        closesAt: defaultClosingValue(),
        options: [
          { id: newId('o'), text: '' },
          { id: newId('o'), text: '' },
        ],
      }
    : {
        question: poll.question,
        description: poll.description || '',
        closesAt: toInputValue(poll.closesAt),
        options: poll.options.map((o) => ({ ...o })),
      };

  // Options that already have votes cannot be removed (the votes would lose their option).
  const lockedOptionIds = isNew
    ? []
    : [...new Set(votes.filter((v) => v.pollId === poll.id).map((v) => v.optionId))];

  async function handleSubmit(values) {
    const data = {
      question: values.question.trim(),
      description: values.description.trim(),
      closesAt: fromInputValue(values.closesAt),
      options: values.options.map((o) => ({ id: o.id, text: o.text.trim() })),
    };
    const saved = isNew ? await createPoll(data) : await updatePoll(poll.id, data);
    navigate(`/polls/${saved.id}`);
  }

  return (
    <section aria-labelledby="form-title">
      <h1 id="form-title">{isNew ? 'New poll' : 'Edit poll'}</h1>
      <PollForm
        key={isNew ? 'new' : poll.id}
        initialValues={initialValues}
        isNew={isNew}
        lockedOptionIds={lockedOptionIds}
        submitLabel={isNew ? 'Create poll' : 'Save changes'}
        onSubmit={handleSubmit}
        onCancel={() => navigate(isNew ? '/' : `/polls/${poll.id}`)}
      />
    </section>
  );
}
