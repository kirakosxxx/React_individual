import { useNavigate, useParams } from 'react-router-dom';
import { usePolls } from '../PollsContext';
import PollForm from '../components/PollForm';
import { Empty, Loading } from '../components/StateViews';

// PAGE 4: create a new poll (/new) or edit one (/polls/:id/edit)
export default function PollEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { polls, status, addPoll, editPoll } = usePolls();

  if (id && status === 'loading') return <Loading />;
  const poll = id ? polls.find((p) => p.id === id) : null;
  if (id && !poll) return <Empty text="Poll not found." />;

  function handleSave(values) {
    if (poll) {
      editPoll(poll.id, values);
      navigate(`/polls/${poll.id}`);
    } else {
      const created = addPoll(values);
      navigate(`/polls/${created.id}`);
    }
  }

  return (
    <section>
      <h1>{poll ? 'Edit poll' : 'New poll'}</h1>
      <PollForm poll={poll} onSave={handleSave} onCancel={() => navigate(-1)} />
    </section>
  );
}
