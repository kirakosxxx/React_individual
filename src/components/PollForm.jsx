import { useRef, useState } from 'react';
import { validatePoll } from '../logic';

// ISO date from the data -> value for <input type="datetime-local"> (local time)
function toInput(iso) {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/**
 * The same form is used to CREATE and to EDIT a poll.
 * Options are written in a textarea, one option per line.
 */
export default function PollForm({ poll, onSave, onCancel }) {
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const [question, setQuestion] = useState(poll ? poll.question : '');
  const [optionsText, setOptionsText] = useState(poll ? poll.options.map((o) => o.text).join('\n') : '');
  const [closesAt, setClosesAt] = useState(toInput(poll ? poll.closesAt : nextWeek));
  const [errors, setErrors] = useState({});

  // useRef: to put the cursor in the question field when it has an error
  const questionRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const lines = optionsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '');

    const found = validatePoll({ question, options: lines, closesAt });
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (found.question) questionRef.current.focus();
      return;
    }

    // keep the old option ids when editing, so existing votes still match
    const options = lines.map((text, i) => ({
      id: poll?.options[i]?.id || `o${Date.now()}${i}`,
      text,
    }));
    onSave({ question: question.trim(), options, closesAt: new Date(closesAt).toISOString() });
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <label htmlFor="question">Question</label>
      <input id="question" ref={questionRef} value={question} onChange={(e) => setQuestion(e.target.value)} />
      {errors.question && <p className="field-error">{errors.question}</p>}

      <label htmlFor="options">Options (one per line)</label>
      <textarea id="options" rows={4} value={optionsText} onChange={(e) => setOptionsText(e.target.value)} />
      {errors.options && <p className="field-error">{errors.options}</p>}

      <label htmlFor="closesAt">Closes at</label>
      <input id="closesAt" type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} />
      {errors.closesAt && <p className="field-error">{errors.closesAt}</p>}

      <div className="buttons">
        <button type="submit" className="primary">
          Save
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
