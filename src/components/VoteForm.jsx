import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePolls } from '../context/PollsContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { checkVote } from '../logic/rules';
import { hasErrors, validateVote } from '../logic/validation';

export default function VoteForm({ poll }) {
  const { votes, castVote } = usePolls();

  // LOCAL STATE: only this form needs these values, so they are not in the Context.
  const [optionId, setOptionId] = useState('');
  const [participantId, setParticipantId] = useLocalStorage('polls-app-last-student-id', '');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
  const [sending, setSending] = useState(false);

  // useRef: to move keyboard focus to the first wrong field.
  const firstOptionRef = useRef(null);
  const idRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage(null);

    const id = participantId.trim();
    const formErrors = validateVote({ optionId, participantId: id });
    setErrors(formErrors);
    if (hasErrors(formErrors)) {
      (formErrors.optionId ? firstOptionRef : idRef).current?.focus();
      return;
    }

    // Quick check with the data we already have (the API checks again before saving).
    const check = checkVote({ poll, votes, participantId: id, optionId });
    if (!check.ok) {
      setMessage({ type: 'error', text: check.reason });
      return;
    }

    setSending(true);
    try {
      await castVote({ pollId: poll.id, optionId, participantId: id });
      setMessage({ type: 'success', text: `Thank you! Vote of participant ${id} was saved.` });
      setOptionId('');
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <fieldset aria-describedby={errors.optionId ? 'option-error' : undefined}>
        <legend>Choose one option</legend>
        {poll.options.map((option, index) => (
          <label key={option.id} className="radio">
            <input
              ref={index === 0 ? firstOptionRef : undefined}
              type="radio"
              name="option"
              value={option.id}
              checked={optionId === option.id}
              onChange={() => setOptionId(option.id)}
            />
            {option.text}
          </label>
        ))}
        {errors.optionId && (
          <p id="option-error" className="field-error">
            {errors.optionId}
          </p>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor="participantId">Student ID (participant)</label>
        <input
          ref={idRef}
          id="participantId"
          inputMode="numeric"
          autoComplete="off"
          value={participantId}
          onChange={(e) => setParticipantId(e.target.value)}
          aria-invalid={Boolean(errors.participantId)}
          aria-describedby={errors.participantId ? 'participantId-error' : 'participantId-hint'}
        />
        {errors.participantId ? (
          <p id="participantId-error" className="field-error">
            {errors.participantId}
          </p>
        ) : (
          <p id="participantId-hint" className="hint">
            4–10 digits, for example 100101. One vote per student.
          </p>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={sending}>
        {sending ? 'Saving…' : 'Vote'}
      </button>

      {message && (
        <div className={`notice notice-${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
          <p>{message.text}</p>
          {message.type === 'success' && <Link to={`/polls/${poll.id}/results`}>See the results</Link>}
        </div>
      )}
    </form>
  );
}
