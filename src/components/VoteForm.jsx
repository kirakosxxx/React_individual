import { useState } from 'react';
import { usePolls } from '../PollsContext';
import { validateVote } from '../logic';

export default function VoteForm({ poll }) {
  const { vote } = usePolls();

  // LOCAL STATE: only this form needs these values
  const [optionId, setOptionId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateVote({ optionId, studentId: studentId.trim() });
    setErrors(found);
    setMessage(null);
    if (Object.keys(found).length > 0) return;

    const result = vote(poll, optionId, studentId.trim());
    if (result.ok) {
      setMessage({ ok: true, text: 'Your vote was saved. Thank you!' });
      setOptionId('');
    } else {
      setMessage({ ok: false, text: result.message });
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>Choose one option</legend>
        {poll.options.map((option) => (
          <label key={option.id} className="radio">
            <input
              type="radio"
              name="option"
              checked={optionId === option.id}
              onChange={() => setOptionId(option.id)}
            />
            {option.text}
          </label>
        ))}
        {errors.optionId && <p className="field-error">{errors.optionId}</p>}
      </fieldset>

      <label htmlFor="studentId">Student ID</label>
      <input id="studentId" inputMode="numeric" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
      {errors.studentId && <p className="field-error">{errors.studentId}</p>}

      <button type="submit" className="primary">
        Vote
      </button>

      {message && (
        <p className={message.ok ? 'box success' : 'box error'} role={message.ok ? 'status' : 'alert'}>
          {message.text}
        </p>
      )}
    </form>
  );
}
